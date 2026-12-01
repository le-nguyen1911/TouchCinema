import mongoose from "mongoose";

const connectdb = async () => {
  try {
    if (mongoose.connection.readyState >= 1) return;

    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not configured in environment variables");
    }

    mongoose.connection.on("connected", () => console.log("Database connected"));
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  } catch (error) {
    console.error("Database connection error:", error.message);
  }
};

export default connectdb;
