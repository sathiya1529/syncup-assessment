const Redis = require("ioredis");

let redisClient = null;
let isConnected = false;

const FEED_CACHE_KEY = "feed:all";
const CACHE_TTL = 60;

function getRedisClient() {
  if (!redisClient) {
    redisClient = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
      lazyConnect: true,
      retryStrategy: (times) => {
        if (times > 3) {
          console.warn("Redis retry limit reached — running without cache.");
          return null;
        }
        return Math.min(times * 200, 2000);
      },
      enableOfflineQueue: false,
    });

    redisClient.on("connect", () => { isConnected = true; console.log("✅ Redis connected"); });
    redisClient.on("error", (err) => { isConnected = false; console.warn("⚠️ Redis error:", err.message); });
    redisClient.on("close", () => { isConnected = false; });
  }
  return redisClient;
}

async function connectRedis() {
  try {
    await getRedisClient().connect();
  } catch (err) {
    console.warn("⚠️ Redis unavailable — cache disabled:", err.message);
  }
}

async function getCachedFeeds() {
  if (!isConnected) return null;
  try {
    const data = await getRedisClient().get(FEED_CACHE_KEY);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

async function setCachedFeeds(feeds) {
  if (!isConnected) return;
  try {
    await getRedisClient().setex(FEED_CACHE_KEY, CACHE_TTL, JSON.stringify(feeds));
  } catch (err) { console.warn("Cache SET error:", err.message); }
}

async function invalidateFeedCache() {
  if (!isConnected) return;
  try {
    await getRedisClient().del(FEED_CACHE_KEY);
  } catch (err) { console.warn("Cache DEL error:", err.message); }
}

module.exports = { connectRedis, getCachedFeeds, setCachedFeeds, invalidateFeedCache, CACHE_TTL };