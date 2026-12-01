const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema(
  {
    rollId: {
      type: String,
      required: true,
    },
    originalLength: {
      type: Number,
      required: true,
      min: 0
    },
    remainingLength: {
      type: Number,
      required: true,
      min: 0
    },
    vendor: {
      type: String,
      default: ""
    },
    purchaseReference: {
      type: String,
      default: ""
    },
    receivedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ["Available", "Consumed", "Damaged"],
      default: "Available"
    }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Bonding Solutions",
        "Surface Protection",
        "Packaging",
        "Speciality Tapes",
        "Industrial Tapes"
      ]
    },
    type: {
      type: String,
      default: ""
    },
    width: {
      type: Number,
      default: 0
    },
    thickness: {
      type: Number,
      default: 0
    },
    brand: {
      type: String,
      default: ""
    },
    manufacturer: {
      type: String,
      default: ""
    },
    standardRollLength: {
      type: Number,
      default: 0
    },
    purchasePrice: {
      type: Number,
      default: 0
    },
    sellingPrice: {
      type: Number,
      default: 0
    },
    minimumStock: {
      type: Number,
      default: 0
    },
    rolls: {
      type: [rollSchema],
      default: []
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
