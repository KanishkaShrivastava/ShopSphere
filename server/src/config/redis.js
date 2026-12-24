import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: {
    connectTimeout: 5000,
    reconnectStrategy: (retries) =>
      Math.min(retries * 200, 5000),
  },
});

redisClient.on("error", (error) => {
  console.error("Redis Error:", error.message);
});

redisClient.on("ready", () => {
  console.log("Redis connected successfully");
});

export default redisClient;