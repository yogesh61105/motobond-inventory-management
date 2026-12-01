const mongoose = require("mongoose");

const movementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    sku: {
      type: String,
      required: true
    },
    rollId: {
      type: String,
      required: true
    },
    movementType: {
      type: String,
      enum: ["Received", "Consumed", "Adjustment", "Damaged"],
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0
    },
    remainingLength: {
      type: Number,
      default: 0
    },
    vendor: {
      type: String,
      default: ""
    },
    reference: {
      type: String,
      default: ""
    },
    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movement", movementSchema);
