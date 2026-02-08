import { db } from '@/lib/db'

export async function GET() {
    try {
        const [totalRides, totalUsers, activeDrivers] = await Promise.all([
            db.ride.count(),
            db.user.count(),
            db.driver.count({ where: { status: 'AVAILABLE' } })
        ])

        // Simple Prometheus format
        const metrics = [
            `axel_rides_total ${totalRides}`,
            `axel_users_total ${totalUsers}`,
            `axel_active_drivers ${activeDrivers}`,
            `axel_system_status 1`,
            `axel_last_updated ${Date.now()}`
        ].join('\n')

        return new Response(metrics, {
            headers: {
                'Content-Type': 'text/plain',
            },
        })
    } catch (error) {
        return new Response('Error collecting metrics', { status: 500 })
    }
}
