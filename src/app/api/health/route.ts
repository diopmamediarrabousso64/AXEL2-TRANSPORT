import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { redis } from '@/lib/cache'

export async function GET(_request: NextRequest) {
  const checks = {
    database: 'unknown',
    redis: 'unknown',
    api: 'operational'
  }

  let isHealthy = true

  // Check database
  try {
    await db.$queryRaw`SELECT 1`
    checks.database = 'connected'
  } catch (error) {
    checks.database = 'disconnected'
    isHealthy = false
  }

  // Check Redis
  try {
    if (redis) {
      await redis.ping()
      checks.redis = 'connected'
    } else {
      checks.redis = 'not configured'
    }
  } catch (error) {
    checks.redis = 'disconnected'
    // Redis is optional, don't mark as unhealthy
  }

  const response = {
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    version: process.env.APP_VERSION || '0.3.0',
    environment: process.env.NODE_ENV,
    services: checks
  }

  return NextResponse.json(response, { 
    status: isHealthy ? 200 : 503 
  })
}
