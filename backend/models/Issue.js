const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    locationType: {
      type: String,
      enum: ["classroom", "hall", "lab", "corridor", "stairs", "other"],
      required: true
    },

    locationName: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: [
        "lights",
        "fans",
        "projector",
        "smart-board",
        "white-board",
        "internet",
        "computer",
        "machine",
        "other"
      ],
      required: true
    },

    assetNumber: {
      type: String, // optional (e.g., Computer 12)
    },

    description: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["open", "in-progress", "resolved"],
      default: "open"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);