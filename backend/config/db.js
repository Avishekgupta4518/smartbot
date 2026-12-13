import mongoose from "mongoose";

const connectDb = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("DB connected successfully..");
  } catch (error) {
    console.error("DB connection failed..", error);
    process.exit(1); 
  }
};

export default connectDb;