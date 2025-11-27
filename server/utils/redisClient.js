import { createClient } from 'redis';
import { runRedis } from './redisRunner.js';

// Redis client create karo
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

// Event listeners
redisClient.on("connect", () => console.log("✅ Connected to Redis"));
redisClient.on("error", (err) => console.error("❌ Redis Client Error", err));
redisClient.on("ready", () => console.log("🚀 Redis is ready"));
redisClient.on("end", () => console.log("🔴 Redis connection closed"));

// Initialize function banayein
let isInitialized = false;

export const initializeRedis = async () => {
  if (isInitialized) {
    return redisClient;
  }

  try {
    // Pehle Redis server start karo
    await runRedis();
    
    // Phir client connect karo
    await redisClient.connect();
    
    isInitialized = true;
    console.log("🎯 Redis client initialized successfully");
    return redisClient;
  } catch (error) {
    console.error("💥 Failed to initialize Redis:", error);
    throw error;
  }
};

export default redisClient;