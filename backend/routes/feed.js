const express = require("express");
const router = express.Router();
const Feed = require("../models/Feed");
const { getCachedFeeds, setCachedFeeds, invalidateFeedCache, CACHE_TTL } = require("../utils/cache");

// GET /feed
router.get("/", async (req, res) => {
  try {
    const cached = await getCachedFeeds();
    if (cached) {
      return res.json({ success: true, source: "cache", cacheTTL: CACHE_TTL, data: cached });
    }
    const feeds = await Feed.find().sort({ createdAt: -1 }).lean();
    await setCachedFeeds(feeds);
    return res.json({ success: true, source: "db", cacheTTL: CACHE_TTL, data: feeds });
  } catch (err) {
    console.error("GET /feed error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// POST /feed
router.post("/", async (req, res) => {
  try {
    const { title, content, author, category, tags } = req.body;

    if (!title || !content || !author) {
      return res.status(400).json({ success: false, message: "title, content, and author are required" });
    }

    const feed = await Feed.create({ title, content, author, category, tags });
    await invalidateFeedCache();

    const io = req.app.get("io");
    if (io) io.emit("new_feed", feed);

    return res.status(201).json({ success: true, data: feed });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    console.error("POST /feed error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;