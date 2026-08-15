const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://mongo_db:27017/civic_report";

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully.");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    // Retry after a delay instead of crashing immediately - useful when
    // the database container is still starting up (Docker/Kubernetes).
    setTimeout(connectDB, 5000);
  }
}

module.exports = connectDB;
