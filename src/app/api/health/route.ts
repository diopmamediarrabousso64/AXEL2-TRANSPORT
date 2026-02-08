import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
    try {
        // Check DB connection
        await db.$queryRaw`SELECT 1`

        return NextResponse.json({
            status: 'UP',
            timestamp: new Date().toISOString(),
            services: {
                database: 'OK',
            },
        })
    } catch (error) {
        return NextResponse.json(
            {
                status: 'DOWN',
                timestamp: new Date().toISOString(),
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 503 }
        )
    }
}
