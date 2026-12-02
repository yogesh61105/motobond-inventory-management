const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const Movement = require("../models/Movement");
router.get("/movements", async (req, res) => {
  try {
    const movements = await Movement.find()
      .sort({ createdAt: -1 })
      .limit(500);

    res.json(movements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
router.post("/:productId/receive", async (req, res) => {
  try {
    const { rollCount, lengthPerRoll, vendor, reference } = req.body;

    if (!Number.isInteger(Number(rollCount)) || Number(rollCount) < 1) {
      return res.status(400).json({ message: "Enter a valid number of rolls" });
    }

    if (!Number.isFinite(Number(lengthPerRoll)) || Number(lengthPerRoll) <= 0) {
      return res.status(400).json({ message: "Enter a valid roll length" });
    }

    if (!vendor || !vendor.trim()) {
      return res.status(400).json({ message: "Vendor is required" });
    }

    const product = await Product.findById(req.params.productId);

    if (!product || !product.active) {
      return res.status(404).json({ message: "Active product not found" });
    }

    const newRolls = [];

    for (let i = 0; i < Number(rollCount); i++) {
      const rollId = `R-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const roll = {
        rollId,
        originalLength: Number(lengthPerRoll),
        remainingLength: Number(lengthPerRoll),
        vendor: vendor.trim(),
        purchaseReference: reference || "",
        status: "Available"
      };

      product.rolls.push(roll);
      newRolls.push(roll);
    }

    await product.save();

    await Movement.insertMany(
      newRolls.map((roll) => ({
        product: product._id,
        productName: product.name,
        sku: product.sku,
        rollId: roll.rollId,
        movementType: "Received",
        quantity: roll.originalLength,
        remainingLength: roll.remainingLength,
        vendor: roll.vendor,
        reference: roll.purchaseReference
      }))
    );

    res.status(201).json({
      message: "Stock received successfully",
      product
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
router.post("/:productId/cut", async (req, res) => {
  try {
    const { rollId, cutLength } = req.body;

    if (!rollId || !Number.isFinite(Number(cutLength)) || Number(cutLength) <= 0) {
      return res.status(400).json({ message: "Enter a valid roll ID and cut length" });
    }

    const product = await Product.findById(req.params.productId);

    if (!product || !product.active) {
      return res.status(404).json({ message: "Active product not found" });
    }

    const roll = product.rolls.find((item) => item.rollId === rollId);

    if (!roll || roll.status !== "Available") {
      return res.status(404).json({ message: "Available roll not found" });
    }

    const amount = Number(cutLength);

    if (amount > roll.remainingLength) {
      return res.status(400).json({
        message: `Insufficient length. Only ${roll.remainingLength} metres remain.`
      });
    }

    roll.remainingLength = Number((roll.remainingLength - amount).toFixed(3));

    if (roll.remainingLength === 0) {
      roll.status = "Consumed";
    }

    await product.save();

    await Movement.create({
      product: product._id,
      productName: product.name,
      sku: product.sku,
      rollId: roll.rollId,
      movementType: "Consumed",
      quantity: amount,
      remainingLength: roll.remainingLength,
      vendor: roll.vendor,
      reference: roll.purchaseReference
    });

    res.json({
      message: "Roll cut successfully",
      product,
      updatedRoll: roll
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
router.post("/:productId/damage", async (req, res) => {
  try {
    const { rollId, reason } = req.body;

    if (!rollId || !reason || !reason.trim()) {
      return res.status(400).json({
        message: "Roll ID and damage reason are required"
      });
    }

    const product = await Product.findById(req.params.productId);

    if (!product || !product.active) {
      return res.status(404).json({ message: "Active product not found" });
    }

    const roll = product.rolls.find((item) => item.rollId === rollId);

    if (!roll || roll.status !== "Available") {
      return res.status(404).json({ message: "Available roll not found" });
    }

    const damagedLength = Number(roll.remainingLength.toFixed(3));

    roll.status = "Damaged";

    await product.save();

    await Movement.create({
      product: product._id,
      productName: product.name,
      sku: product.sku,
      rollId: roll.rollId,
      movementType: "Damaged",
      quantity: damagedLength,
      remainingLength: damagedLength,
      vendor: roll.vendor,
      reference: roll.purchaseReference,
      notes: reason.trim()
    });

    res.json({
      message: "Roll marked as damaged successfully",
      product,
      damagedRoll: roll
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post("/:productId/adjust", async (req, res) => {
  try {
    const { rollId, adjustmentType, quantity, reason } = req.body;

    if (
      !rollId ||
      !["Increase", "Decrease"].includes(adjustmentType) ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0 ||
      !reason ||
      !reason.trim()
    ) {
      return res.status(400).json({
        message: "Enter a valid roll ID, adjustment type, quantity and reason"
      });
    }

    const product = await Product.findById(req.params.productId);

    if (!product || !product.active) {
      return res.status(404).json({ message: "Active product not found" });
    }

    const roll = product.rolls.find((item) => item.rollId === rollId);

    if (!roll || roll.status !== "Available") {
      return res.status(404).json({ message: "Available roll not found" });
    }

    const amount = Number(quantity);
    let newLength = roll.remainingLength;

    if (adjustmentType === "Increase") {
      newLength += amount;
    } else {
      if (amount > roll.remainingLength) {
        return res.status(400).json({
          message: `Cannot reduce more than ${roll.remainingLength} metres available`
        });
      }

      newLength -= amount;
    }

    newLength = Number(newLength.toFixed(3));
    roll.remainingLength = newLength;

    if (newLength === 0) {
      roll.status = "Consumed";
    }

    await product.save();

    await Movement.create({
      product: product._id,
      productName: product.name,
      sku: product.sku,
      rollId: roll.rollId,
      movementType: "Adjustment",
      quantity: amount,
      remainingLength: newLength,
      vendor: roll.vendor,
      reference: roll.purchaseReference,
      notes: `${adjustmentType}: ${reason.trim()}`
    });

    res.json({
      message: "Stock adjusted successfully",
      product,
      updatedRoll: roll
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
