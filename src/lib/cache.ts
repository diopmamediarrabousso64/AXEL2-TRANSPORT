import Redis from 'ioredis'
import { logger } from './logger'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

// Create Redis client with lazy connection
export const redis = new Redis(redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 3,
})

redis.on('error', (err) => {
    logger.error('Redis connection error:', err)
})

redis.on('connect', () => {
    logger.info('Connected to Redis')
})

/**
 * Cache utility functions
 */
export async function getCache<T>(key: string): Promise<T | null> {
    try {
        const data = await redis.get(key)
        return data ? JSON.parse(data) : null
    } catch (err) {
        logger.error(`Cache GET error for key ${key}:`, err)
        return null
    }
}

export async function setCache(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    try {
        const data = JSON.stringify(value)
        await redis.set(key, data, 'EX', ttlSeconds)
    } catch (err) {
        logger.error(`Cache SET error for key ${key}:`, err)
    }
}

export async function deleteCache(key: string): Promise<void> {
    try {
        await redis.del(key)
    } catch (err) {
        logger.error(`Cache DEL error for key ${key}:`, err)
    }
}

export async function deleteCachePattern(pattern: string): Promise<void> {
    try {
        const keys = await redis.keys(pattern)
        if (keys.length > 0) {
            await redis.del(...keys)
        }
    } catch (err) {
        logger.error(`Cache DEL pattern error for ${pattern}:`, err)
    }
}
