import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import chatRoutes from "./routes/chat.js";

const app = express();
const port = Number(process.env.PORT || 8080);
if (process.env.RENDER) app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({limit: "24kb"}));
app.use("/api", chatRoutes);
app.use(express.static(fileURLToPath(new URL("../Frontend/dist/", import.meta.url))));

if (!process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY?.startsWith("gsk_")) {
    throw new Error("Set GROQ_API_KEY before starting SigmaGPT.");
}
if (process.env.HISTORY_MODE !== "browser") {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {serverSelectionTimeoutMS: 8000});
    } catch (error) {
        console.error("MongoDB connection failed", error.name, error.code);
        process.exit(1);
    }
}
app.listen(port, "0.0.0.0", () => console.log(`SigmaGPT running on ${port}`));

