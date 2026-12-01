import mongoose from "mongoose";

let cachedPromise = null;
let lastDbError = null;

export const getLastDbError = () => lastDbError;

const connectdb = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      lastDbError = null;
      return true;
    }

    const uri = (process.env.MONGODB_URI || process.env.MONGO_URL || "").trim();
    if (!uri) {
      throw new Error("MONGODB_URI is not configured in environment variables");
    }

    if (!cachedPromise) {
      mongoose.connection.on("connected", () => {
        lastDbError = null;
        console.log("Database connected");
      });
      cachedPromise = mongoose
        .connect(uri, {
          dbName: "touchcinema",
          serverSelectionTimeoutMS: 5000,
        })
        .catch((err) => {
          cachedPromise = null;
          throw err;
        });
    }

    await cachedPromise;
    lastDbError = null;
    return true;
  } catch (error) {
    lastDbError = error.message;
    console.error("Database connection error:", error.message);
    return false;
  }
};

export default connectdb;
