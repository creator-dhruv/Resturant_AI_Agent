import mongoose from "mongoose";

async function dbconnect() {
    const mongoUrl = process.env.MONGO_URL;
    if (!mongoUrl) {
        throw new Error("MONGO_URL is not set in environment variables");
    }

    try {
        await mongoose.connect(mongoUrl);
        console.log("MongoDB connected:", mongoose.connection.name);
    } catch (error) {
        console.error("MongoDB connection error:", error);
        throw error;
    }
}


export default dbconnect