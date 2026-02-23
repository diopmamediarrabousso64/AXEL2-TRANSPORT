import Redis from 'ioredis'
import { logger } from './logger'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

// Create Redis client with lazy connection
const createRedisClient = () => {
    if (!process.env.REDIS_URL && process.env.NODE_ENV === 'development') {
        logger.warn('REDIS_URL not found, using mock cache')
        return null
    }
    return new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        connectTimeout: 5000,
        retryStrategy: (times) => times > 3 ? null : Math.min(times * 200, 1000),
    })
}

export const redis = createRedisClient()


if (redis) {
    redis.on('error', (err) => {
        logger.error('Redis connection error:', err)
    })

    redis.on('connect', () => {
        logger.info('Connected to Redis')
    })
}


/**
 * Cache utility functions
 */
export async function getCache<T>(key: string): Promise<T | null> {
    try {
        if (!redis) return null
        const data = await redis.get(key)
        return data ? JSON.parse(data) : null
    } catch (err) {
        logger.error(`Cache GET error for key ${key}:`, err)
        return null
    }
}

export async function setCache(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    try {
        if (!redis) return
        const data = JSON.stringify(value)
        await redis.set(key, data, 'EX', ttlSeconds)
    } catch (err) {
        logger.error(`Cache SET error for key ${key}:`, err)
    }
}

export async function deleteCache(key: string): Promise<void> {
    try {
        if (!redis) return
        await redis.del(key)
    } catch (err) {
        logger.error(`Cache DEL error for key ${key}:`, err)
    }
}

export async function deleteCachePattern(pattern: string): Promise<void> {
    try {
        if (!redis) return
        const keys = await redis.keys(pattern)
        if (keys.length > 0) {
            await redis.del(...keys)
        }
    } catch (err) {
        logger.error(`Cache DEL pattern error for ${pattern}:`, err)
    }
}
