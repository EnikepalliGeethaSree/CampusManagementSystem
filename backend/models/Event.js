const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    venue: {
      type: String,
      required: true
    },

    agenda: {
      type: String,
      required: true
    },

    date: {
      type: String,
      required: true
    },

    startTime: {
      type: String,
      required: true
    },

    endTime: {
      type: String,
      required: true
    },

    organizedBy: {
      type: String,
      required: true
    },

    registrationStatus: {
      type: String,
      enum: ["available", "full"],
      default: "available"
    },

    registrationFee: {
      type: Number,
      default: 0
    },

    extraDetails: {
      type: String
    },

    flyerImage: {
      type: String // we will store image file path here
    },
    
    status: {
      type: String,
      enum: ["upcoming", "completed"],
      default: "upcoming"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);