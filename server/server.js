import dotenv from "dotenv/config";
import redisClient from "./src/config/redis.js";

const startServer = async () => {
  try {
    const { default: app } = await import("./app.js");

    const { default: connectDB } = await import(
      "./src/config/db.js"
    );

    await connectDB();
    await redisClient.connect();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`ShopSphere running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
