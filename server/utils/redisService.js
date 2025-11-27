import redisClient, { initializeRedis } from "./redisClient.js";

export class RedisService {
  static async ensureConnected() {
    try {
      if (!redisClient.isOpen) {
        await initializeRedis();
      }
      return true;
    } catch (error) {
      console.error("❌ Redis connection failed:", error);
      return false;
    }
  }

  // Cache set with model tracking
  static async setCache(key, data, expireTime = 3600, modelName = null) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) {
        console.log("⚠️ Redis not available, skipping cache");
        return false;
      }

      await redisClient.setEx(key, expireTime, JSON.stringify(data));

      // Track key for model-level invalidation
      if (modelName) {
        await this._trackModelKey(modelName, key, expireTime);
      }

      return true;
    } catch (error) {
      console.error("❌ Redis set error:", error);
      return false;
    }
  }

  static async getCache(key) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) {
        console.log("⚠️ Redis not available, returning null");
        return null;
      }

      const cachedData = await redisClient.get(key);
      if (cachedData) {
        console.log(`✅ Cache hit for key: ${key}`);
        return JSON.parse(cachedData);
      }
      console.log(`❌ Cache miss for key: ${key}`);
      return null;
    } catch (error) {
      console.error("❌ Redis get error:", error);
      return null;
    }
  }

  // Delete single key
  static async deleteCache(key) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) return false;

      await redisClient.del(key);
      console.log(`🗑️ Cache deleted for key: ${key}`);
      return true;
    } catch (error) {
      console.error("❌ Redis delete error:", error);
      return false;
    }
  }

  // Delete by pattern
  static async deletePattern(pattern) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) return false;

      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(`🗑️ Deleted ${keys.length} keys with pattern: ${pattern}`);
      }
      return true;
    } catch (error) {
      console.error("❌ Redis delete pattern error:", error);
      return false;
    }
  }

  // ✅ **NEW: Invalidate all cache for a specific model**
  static async invalidateModel(modelName) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) return false;

      const pattern = `*${modelName}:*`;
      const keys = await redisClient.keys(pattern);

      if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(
          `🔄 Invalidated ${keys.length} cache keys for model: ${modelName}`
        );
      }

      return true;
    } catch (error) {
      console.error("❌ Redis invalidateModel error:", error);
      return false;
    }
  }

  static async _trackModelKey(modelName, key, expireTime) {
    try {
      const trackingKey = `tracking:${modelName}`;
      await redisClient.sAdd(trackingKey, key);
      await redisClient.expire(trackingKey, Math.max(expireTime, 3600));
    } catch (error) {
      console.error("❌ Model tracking error:", error);
    }
  }
}
