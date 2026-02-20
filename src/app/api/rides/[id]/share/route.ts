import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/rides/[id]/share - Generate ride share link
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const ride = await db.ride.findUnique({
      where: { id },
      include: {
        client: {
          include: { user: true }
        },
        driver: {
          include: { user: true }
        },
      },
    })

    if (!ride) {
      return NextResponse.json(
        { error: 'Course non trouvée' },
        { status: 404 }
      )
    }

    // Generate a shareable link
    // In production, this would be a real tracking link with authentication
    const shareLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/share/ride/${ride.id}`

    // Get user ID for audit log
    const client = await db.client.findUnique({
      where: { id: ride.clientId },
      select: { userId: true },
    })

    // Log the share action
    if (client) {
      await db.auditLog.create({
        data: {
          userId: client.userId,
          action: 'SHARE_RIDE',
          resource: 'Ride',
          resourceId: ride.id,
          details: `Ride shared by ${ride.client.user.name}`,
          ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Lien de partage généré',
      shareLink,
      rideDetails: {
        id: ride.id,
        pickupAddress: ride.pickupAddress,
        dropoffAddress: ride.dropoffAddress,
        status: ride.status,
        driverName: ride.driver?.user.name,
        driverPhone: ride.driver?.user.phone,
        vehiclePlate: ride.driver?.vehiclePlate,
      },
    })
  } catch (error) {
    logger.error('Share ride error:', error)
    return NextResponse.json(
      { error: 'Erreur lors du partage du trajet' },
      { status: 500 }
    )
  }
}
