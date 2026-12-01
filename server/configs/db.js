import mongoose from "mongoose";

let cachedPromise = null;

const connectdb = async () => {
  try {
    if (mongoose.connection.readyState === 1) return;

    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not configured in environment variables");
    }

    if (!cachedPromise) {
      mongoose.connection.on("connected", () => console.log("Database connected"));
      cachedPromise = mongoose
        .connect(uri, { serverSelectionTimeoutMS: 5000 })
        .catch((err) => {
          cachedPromise = null;
          throw err;
        });
    }

    await cachedPromise;
  } catch (error) {
    console.error("Database connection error:", error.message);
  }
};

export default connectdb;
