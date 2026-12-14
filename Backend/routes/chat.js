import express from "express";
import { createHash } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import Thread from "../models/Thread.js";
import getReply, { chatEnabled } from "../utils/openai.js";

const router = express.Router();
const browser = process.env.HISTORY_MODE === "browser";
const limits = {
    windowMs: 60000,
    message: {error: "Message limit reached. Try again in a minute."}
};
router.get("/health", (req, res) => res.json({history: browser ? "browser" : "mongo", chatEnabled}));
router.use(rateLimit({...limits, limit: 90}));
router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    const token = req.get("X-Session");
    if (!/^[a-f0-9-]{36}$/.test(token || "")) return res.sendStatus(401);
    req.owner = createHash("sha256").update(token).digest("hex");
    next();
});

if (!browser) {
    router.get("/thread", async (req, res) => {
        const threads = await Thread.find({owner: req.owner}, "threadId title -_id")
            .sort({updatedAt: -1}).limit(100);
        res.json(threads);
    });

    router.get("/thread/:threadId", async (req, res) => {
        const thread = await Thread.findOne({owner: req.owner, threadId: req.params.threadId});
        if (!thread) return res.sendStatus(404);
        res.json(thread.messages);
    });

    router.delete("/thread/:threadId", async (req, res) => {
        const result = await Thread.deleteOne({owner: req.owner, threadId: req.params.threadId});
        res.sendStatus(result.deletedCount ? 204 : 404);
    });
}

router.post("/chat", rateLimit({...limits, limit: 6}),
    rateLimit({...limits, limit: 30, keyGenerator: () => "global"}),
    async (req, res) => {
        if (!chatEnabled) return res.status(503).json({error: "Chat is temporarily unavailable."});
        const {threadId, message} = req.body || {};
        if (typeof threadId !== "string" || !/^[a-f0-9-]{36}$/.test(threadId) ||
            typeof message !== "string" || !message.trim() || message.length > 3000) {
            return res.status(400).json({error: "Enter a message of up to 3000 characters."});
        }
        let reply;
        try {
            reply = await getReply(message);
        } catch (error) {
            console.error("Chat request failed", error.message);
            return res.status(502).json({error: "AI service unavailable. Please try again."});
        }
        if (!browser) {
            await Thread.updateOne({owner: req.owner, threadId}, {
                $setOnInsert: {title: message.slice(0, 80)},
                $set: {updatedAt: new Date()},
                $push: {messages: {$each: [{role: "user", content: message}, {role: "assistant", content: reply}]}}
            }, {upsert: true});
        }
        res.json({reply});
    });

router.use((err, req, res, next) => {
    console.error("History error", err.name);
    res.status(500).json({error: "Could not access chat history."});
});

export default router;
