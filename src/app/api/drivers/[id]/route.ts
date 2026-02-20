import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { DriverStatus } from '@prisma/client'

// GET /api/drivers/[id] - Get driver details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const driver = await db.driver.findUnique({
      where: { id: params.id },
      include: {
        user: true,
        rides: {
          orderBy: { requestedAt: 'desc' },
          take: 10,
        },
        earningsRecords: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        payouts: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        locationHistory: {
          orderBy: { timestamp: 'desc' },
          take: 50,
        },
      },
    })

    if (!driver) {
      return NextResponse.json(
        { error: 'Chauffeur non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, driver })
  } catch (error) {
    logger.error('Get driver error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du chauffeur' },
      { status: 500 }
    )
  }
}

// DELETE /api/drivers/[id] - Delete/suspend driver
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Update user status to suspended
    const driver = await db.driver.findUnique({
      where: { id: params.id },
      include: { user: true },
    })

    if (!driver) {
      return NextResponse.json(
        { error: 'Chauffeur non trouvé' },
        { status: 404 }
      )
    }

    await db.user.update({
      where: { id: driver.userId },
      data: { status: 'SUSPENDED' },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: driver.userId,
        action: 'DRIVER_SUSPENDED',
        resource: 'Driver',
        resourceId: params.id,
        details: `Driver suspended by admin`,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Chauffeur suspendu avec succès',
    })
  } catch (error) {
    logger.error('Delete driver error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suspension du chauffeur' },
      { status: 500 }
    )
  }
}

// POST /api/drivers/[id]/payout - Request payout
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { amount, method } = body

    const driver = await db.driver.findUnique({
      where: { id: params.id },
    })

    if (!driver) {
      return NextResponse.json(
        { error: 'Chauffeur non trouvé' },
        { status: 404 }
      )
    }

    if (driver.availableBalance < amount) {
      return NextResponse.json(
        { error: 'Solde insuffisant' },
        { status: 400 }
      )
    }

    // Create payout record
    const payout = await db.payout.create({
      data: {
        driverId: params.id,
        amount,
        method: method || 'WAVE',
        status: 'PROCESSING',
        reference: `PAYOUT-${Date.now()}`,
      },
    })

    // Update driver balance
    await db.driver.update({
      where: { id: params.id },
      data: {
        availableBalance: { decrement: amount },
      },
    })

    return NextResponse.json({
      success: true,
      payout,
      message: 'Demande de virement soumise avec succès',
    })
  } catch (error) {
    logger.error('Create payout error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du virement' },
      { status: 500 }
    )
  }
}
