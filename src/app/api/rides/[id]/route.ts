import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { RideStatus, DriverStatus } from '@prisma/client'

// GET /api/rides/[id] - Get ride details
export async function GET(
  _request: NextRequest,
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
        locationUpdates: {
          orderBy: { timestamp: 'desc' },
          take: 10,
        },
      },
    })

    if (!ride) {
      return NextResponse.json(
        { error: 'Course non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, ride })
  } catch (error) {
    logger.error('Get ride error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la course' },
      { status: 500 }
    )
  }
}

// PATCH /api/rides/[id] - Update ride status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { action, driverId, clientRating, driverRating, clientComment, driverComment } = body

    const ride = await db.ride.findUnique({
      where: { id: id },
    })

    if (!ride) {
      return NextResponse.json(
        { error: 'Course non trouvée' },
        { status: 404 }
      )
    }

    // If ride is already cancelled or completed, return success without doing anything
    if (ride.status === RideStatus.CANCELLED || ride.status === RideStatus.COMPLETED) {
      return NextResponse.json({
        success: true,
        ride: ride,
        message: ride.status === RideStatus.CANCELLED ? 'Course déjà annulée' : 'Course déjà terminée',
      })
    }

    let updateData: any = {}
    let message = ''

    switch (action) {
      case 'accept':
        if (ride.status !== RideStatus.REQUESTED) {
          return NextResponse.json(
            { error: 'Cette course n\'est plus disponible' },
            { status: 400 }
          )
        }
        updateData = {
          status: RideStatus.ACCEPTED,
          driverId,
          acceptedAt: new Date(),
        }
        // Update driver status
        await db.driver.update({
          where: { id: driverId },
          data: { status: DriverStatus.ON_RIDE },
        })
        message = 'Course acceptée'
        break

      case 'arrived':
        if (ride.status !== RideStatus.ACCEPTED) {
          return NextResponse.json(
            { error: 'Statut de course invalide' },
            { status: 400 }
          )
        }
        updateData = {
          status: RideStatus.DRIVER_ARRIVED,
          arrivedAt: new Date(),
        }
        message = 'Chauffeur arrivé'
        break

      case 'start':
        if (ride.status !== RideStatus.DRIVER_ARRIVED) {
          return NextResponse.json(
            { error: 'Statut de course invalide' },
            { status: 400 }
          )
        }
        updateData = {
          status: RideStatus.IN_PROGRESS,
          startedAt: new Date(),
        }
        message = 'Course démarrée'
        break

      case 'complete':
        if (ride.status !== RideStatus.IN_PROGRESS) {
          return NextResponse.json(
            { error: 'Statut de course invalide' },
            { status: 400 }
          )
        }
        updateData = {
          status: RideStatus.COMPLETED,
          completedAt: new Date(),
          clientRating,
          driverRating,
          clientComment,
          driverComment,
          paymentStatus: 'COMPLETED',
        }

        // Create earnings record for driver
        if (ride.driverId) {
          await db.earningsRecord.create({
            data: {
              driverId: ride.driverId,
              amount: ride.finalPrice / 100, // Convert to FCFA
              commission: ride.greenTCommission / 100,
              netEarnings: (ride.finalPrice - ride.greenTCommission) / 100,
            },
          })

          // Update driver earnings and status
          await db.driver.update({
            where: { id: ride.driverId },
            data: {
              earnings: { increment: (ride.finalPrice - ride.greenTCommission) / 100 },
              availableBalance: { increment: (ride.finalPrice - ride.greenTCommission) / 100 * 0.7 },
              pendingBalance: { increment: (ride.finalPrice - ride.greenTCommission) / 100 * 0.3 },
              totalRides: { increment: 1 },
              status: DriverStatus.ONLINE,
            },
          })
        }

        // Create ride history for client
        await db.rideHistory.create({
          data: {
            clientId: ride.clientId,
            rideId: ride.id,
            rideType: ride.type,
            pickupAddress: ride.pickupAddress,
            dropoffAddress: ride.dropoffAddress,
            price: ride.finalPrice,
            paymentMethod: ride.paymentMethod,
            status: RideStatus.COMPLETED,
            completedAt: new Date(),
          },
        })

        // Update client totals
        await db.client.update({
          where: { id: ride.clientId },
          data: {
            totalRides: { increment: 1 },
            totalSpent: { increment: ride.finalPrice },
          },
        })

        message = 'Course terminée avec succès'
        break

      case 'cancel':
        updateData = {
          status: RideStatus.CANCELLED,
          cancelledAt: new Date(),
        }

        // Update driver status if assigned
        if (ride.driverId) {
          try {
            await db.driver.update({
              where: { id: ride.driverId },
              data: { status: DriverStatus.ONLINE },
            })
          } catch (driverError) {
            logger.error('Error updating driver status during cancel:', driverError)
            // Don't fail the entire cancel if driver update fails
            // The ride will still be cancelled
          }
        }

        message = 'Course annulée'
        break

      default:
        return NextResponse.json(
          { error: 'Action invalide' },
          { status: 400 }
        )
    }

    const updatedRide = await db.ride.update({
      where: { id },
      data: updateData,
      include: {
        client: {
          include: { user: true }
        },
        driver: {
          include: { user: true }
        },
      },
    })

    // Get user IDs for audit log
    let userId: string | undefined
    if (updatedRide.clientId) {
      const client = await db.client.findUnique({
        where: { id: updatedRide.clientId },
        select: { userId: true },
      })
      userId = client?.userId
    } else if (updatedRide.driverId) {
      const driver = await db.driver.findUnique({
        where: { id: updatedRide.driverId },
        select: { userId: true },
      })
      userId = driver?.userId
    }

    // Create audit log
    if (userId) {
      try {
        await db.auditLog.create({
          data: {
            userId,
            action: `RIDE_${action.toUpperCase()}`,
            resource: 'Ride',
            resourceId: ride.id,
            details: message,
          },
        })
      } catch (auditError) {
        logger.error('Error creating audit log:', auditError)
        // Don't fail the entire operation if audit log creation fails
      }
    }

    return NextResponse.json({
      success: true,
      ride: updatedRide,
      message,
    })
  } catch (error) {
    logger.error('Update ride error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la course' },
      { status: 500 }
    )
  }
}
