import { createClient } from 'redis';
import { runRedis } from './redisRunner.js';

// Track Redis availability
let isRedisAvailable = false;
let isInitialized = false;
let connectionAttempted = false;

// Redis client with optional configuration
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    reconnectStrategy: false, // Disable automatic reconnection
  },
});

// Event listeners - only log when Redis is actually available
redisClient.on("connect", () => {
  console.log("✅ Connected to Redis");
  isRedisAvailable = true;
});

redisClient.on("error", (err) => {
  // Only log error once, not repeatedly
  if (!connectionAttempted || isRedisAvailable) {
    console.log("⚠️ Redis is not available - continuing without caching");
    isRedisAvailable = false;
  }
});

redisClient.on("ready", () => {
  console.log("🚀 Redis is ready");
  isRedisAvailable = true;
});

redisClient.on("end", () => {
  console.log("🔴 Redis connection closed");
  isRedisAvailable = false;
});

// Initialize function with graceful failure
export const initializeRedis = async () => {
  if (isInitialized) {
    return redisClient;
  }

  connectionAttempted = true;

  try {
    // Try to start Redis server (may fail on non-Windows or if already running)
    try {
      await runRedis();
    } catch (runError) {
      console.log("ℹ️ Redis server not started (may already be running or not installed)");
    }

    // Try to connect to Redis client with timeout
    await Promise.race([
      redisClient.connect(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Connection timeout')), 5000)
      )
    ]);

    isInitialized = true;
    isRedisAvailable = true;
    console.log("🎯 Redis client initialized successfully");
    return redisClient;
  } catch (error) {
    isRedisAvailable = false;
    isInitialized = false;
    console.log("ℹ️ Redis not available - server will continue without caching");
    console.log("💡 To enable caching, install and start Redis server");
    // Don't throw error - let server continue without Redis
    return null;
  }
};

// Check if Redis is available
export const isRedisConnected = () => {
  return isRedisAvailable && redisClient.isOpen;
};

export default redisClient;