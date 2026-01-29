import redisClient, { initializeRedis, isRedisConnected } from "./redisClient.js";

export class RedisService {
  static async ensureConnected() {
    try {
      // Check if Redis is already connected
      if (isRedisConnected()) {
        return true;
      }

      // Try to initialize if not already connected
      if (!redisClient.isOpen) {
        const result = await initializeRedis();
        return result !== null && isRedisConnected();
      }

      return false;
    } catch (error) {
      // Silently fail - Redis is optional
      return false;
    }
  }

  // Cache set with model tracking
  static async setCache(key, data, expireTime = 3600, modelName = null) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) {
        // Silently skip caching when Redis is not available
        return false;
      }

      await redisClient.setEx(key, expireTime, JSON.stringify(data));

      // Track key for model-level invalidation
      if (modelName) {
        await this._trackModelKey(modelName, key, expireTime);
      }

      return true;
    } catch (error) {
      // Silently fail - Redis is optional
      return false;
    }
  }

  static async getCache(key) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) {
        // Silently return null when Redis is not available
        return null;
      }

      const cachedData = await redisClient.get(key);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      return null;
    } catch (error) {
      // Silently fail - Redis is optional
      return null;
    }
  }

  // Delete single key
  static async deleteCache(key) {
    try {
      const isConnected = await this.ensureConnected();
      if (!isConnected) return false;

      await redisClient.del(key);
      return true;
    } catch (error) {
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
      }
      return true;
    } catch (error) {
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
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  static async _trackModelKey(modelName, key, expireTime) {
    try {
      const trackingKey = `tracking:${modelName}`;
      await redisClient.sAdd(trackingKey, key);
      await redisClient.expire(trackingKey, Math.max(expireTime, 3600));
    } catch (error) {
      // Silently fail - Redis is optional
    }
  }
}
