const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["pothole", "streetlight", "water_leak", "garbage", "other"],
      required: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    photoUrl: { type: String, default: null },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        // [longitude, latitude] - GeoJSON order, NOT lat/lng
        type: [Number],
        required: true,
      },
      // How the location was obtained - useful for the "manual pin" option
      source: {
        type: String,
        enum: ["gps", "manual"],
        default: "gps",
      },
    },
    address: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "resolved"],
      default: "pending",
    },
    statusNote: { type: String, default: "" },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    resolutionNote: { type: String, default: "" },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Geospatial index - enables $near queries like "issues within 2km of me"
issueSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Issue", issueSchema);
