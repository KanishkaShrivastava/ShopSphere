import redisClient from "../config/redis.js";

// Get current cache version
export const getCacheVersion = async (namespace) => {
  if (!redisClient.isReady) return null;

  try {
    const version = await redisClient.get(
      `version:${namespace}`
    );

    return version || "0";
  } catch (error) {
    console.error("Cache version error:", error.message);
    return null;
  }
};

// Read cached data
export const getCache = async (key) => {
  if (!redisClient.isReady) return null;

  try {
    const cached = await redisClient.get(key);

    if (cached) {
      console.log("Redis Cache HIT:", key);
      return JSON.parse(cached);
    }

    console.log("Redis Cache MISS:", key);
    return null;
  } catch (error) {
    console.error("Cache read error:", error.message);
    return null;
  }
};

// Store data with expiration
export const setCache = async (key, data, ttl = 300) => {
  if (!redisClient.isReady) return;

  try {
    await redisClient.setEx(
      key,
      ttl,
      JSON.stringify(data)
    );

    console.log("Redis Cache Stored:", key);
  } catch (error) {
    console.error("Cache write error:", error.message);
  }
};

// Invalidate an entire cache namespace
export const invalidateCache = async (...namespaces) => {
  if (!redisClient.isReady) return;

  try {
    for (const namespace of namespaces) {
      await redisClient.incr(`version:${namespace}`);

      console.log("Cache invalidated:", namespace);
    }
  } catch (error) {
    console.error(
      "Cache invalidation error:",
      error.message
    );
  }
};