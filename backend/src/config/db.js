const mongoose = require("mongoose");
const { DB_OPTIONS } = require("../constants");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, DB_OPTIONS);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
