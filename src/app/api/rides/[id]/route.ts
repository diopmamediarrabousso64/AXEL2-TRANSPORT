import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { RideStatus, DriverStatus } from '@prisma/client'

// GET /api/rides/[id] - Get ride details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const ride = await db.ride.findUnique({
      where: { id: params.id },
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
    console.error('Get ride error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la course' },
      { status: 500 }
    )
  }
}

// PATCH /api/rides/[id] - Update ride status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { action, driverId, clientRating, driverRating, clientComment, driverComment } = body

    const ride = await db.ride.findUnique({
      where: { id: params.id },
    })

    if (!ride) {
      return NextResponse.json(
        { error: 'Course non trouvée' },
        { status: 404 }
      )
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
          await db.driver.update({
            where: { id: ride.driverId },
            data: { status: DriverStatus.ONLINE },
          })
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
      where: { id: params.id },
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

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: updatedRide.clientId,
        action: `RIDE_${action.toUpperCase()}`,
        resource: 'Ride',
        resourceId: ride.id,
        details: message,
      },
    })

    return NextResponse.json({
      success: true,
      ride: updatedRide,
      message,
    })
  } catch (error) {
    console.error('Update ride error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la course' },
      { status: 500 }
    )
  }
}
