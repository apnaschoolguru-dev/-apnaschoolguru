import mongoose from "mongoose";

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return false;

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    console.warn("MongoDB unavailable; using in-memory seed data.");
    return false;
  }
}
