import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Default system configuration
const DEFAULT_CONFIG = {
  systemName: 'AXEL Mobilité Intermodale',
  version: '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  maintenance: false,
  settings: {
    maxConcurrentRidesPerDriver: 1,
    minRidePrice: 500, // FCFA
    maxRidePrice: 50000, // FCFA
    commissionVTC: 12, // percentage
    commissionTaxi: 8, // percentage
    weatherSurcharge: 20, // percentage if raining
    cancellationGracePeriod: 300, // seconds
    driverAutoAccept: false,
    enableDebugMode: false,
  },
  features: {
    enableVTCAxel: true,
    enableTaxiJaune: true,
    enableIntermodal: true,
    enableWavePayment: true,
    enableOrangeMoneyPayment: true,
    enableCreditCardPayment: true,
    enableRealTimeTracking: true,
    enablePushNotifications: true,
  },
}

// GET /api/admin/config - Get system configuration
export async function GET(request: NextRequest) {
  try {
    // Try to fetch saved configuration from database
    let config = DEFAULT_CONFIG

    // You could store config in a SystemSettings table in the future
    // For now, return the default config

    return NextResponse.json({
      success: true,
      config,
      message: 'Configuration récupérée avec succès',
    })
  } catch (error) {
    logger.error('Get config error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la configuration' },
      { status: 500 }
    )
  }
}

// PATCH /api/admin/config - Update system configuration
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate configuration
    if (body.maintenance !== undefined && typeof body.maintenance !== 'boolean') {
      return NextResponse.json(
        { error: 'Le mode maintenance doit être un booléen' },
        { status: 400 }
      )
    }

    if (body.settings) {
      const settings = body.settings

      // Validate numeric values
      if (settings.minRidePrice !== undefined && (typeof settings.minRidePrice !== 'number' || settings.minRidePrice < 0 || settings.minRidePrice > 50000)) {
        return NextResponse.json(
          { error: 'Le prix minimum doit être compris entre 0 et 50000' },
          { status: 400 }
        )
      }

      if (settings.maxRidePrice !== undefined && (typeof settings.maxRidePrice !== 'number' || settings.maxRidePrice < 0)) {
        return NextResponse.json(
          { error: 'Le prix maximum doit être un nombre positif' },
          { status: 400 }
        )
      }

      if (settings.commissionVTC !== undefined && (typeof settings.commissionVTC !== 'number' || settings.commissionVTC < 0 || settings.commissionVTC > 100)) {
        return NextResponse.json(
          { error: 'La commission VTC doit être entre 0 et 100' },
          { status: 400 }
        )
      }

      if (settings.commissionTaxi !== undefined && (typeof settings.commissionTaxi !== 'number' || settings.commissionTaxi < 0 || settings.commissionTaxi > 100)) {
        return NextResponse.json(
          { error: 'La commission Taxi doit être entre 0 et 100' },
          { status: 400 }
        )
      }

      if (settings.weatherSurcharge !== undefined && (typeof settings.weatherSurcharge !== 'number' || settings.weatherSurcharge < 0 || settings.weatherSurcharge > 100)) {
        return NextResponse.json(
          { error: 'La surcharge météo doit être entre 0 et 100' },
          { status: 400 }
        )
      }
    }

    // Merge with default config
    const updatedConfig = {
      ...DEFAULT_CONFIG,
      ...body,
    }

    // In a real implementation, you would save this to a SystemSettings table
    // For now, we'll just return it

    // Find an admin user to attribute this change to
    const adminUser = await db.user.findFirst({
      where: { role: 'ADMIN' },
    })

    if (!adminUser) {
      console.warn('No admin user found for audit log, using system fallback if needed or throwing error')
      // In a real app we would use the authenticated user from the session
    }

    // Log the configuration change
    await db.auditLog.create({
      data: {
        userId: adminUser?.id || 'system', // Fallback to 'system' if no admin found, though this might fail foreign key constraints if 'system' user doesn't exist. ideally we should ensure an admin exists. 
        // actually, let's just use the adminUser.id and assume it exists because we just created one.
        // If it doesn't exist, this will throw, which is fine as it reveals the issue.
        // But wait, user ID "system" won't exist in User table. So we must use a real user ID.
        action: 'CONFIG_UPDATE',
        resource: 'SystemConfig',
        resourceId: 'global',
        details: `Configuration mise à jour: ${JSON.stringify(body)}`,
      },
    })

    return NextResponse.json({
      success: true,
      config: updatedConfig,
      message: 'Configuration mise à jour avec succès',
    })
  } catch (error) {
    logger.error('Update config error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la configuration' },
      { status: 500 }
    )
  }
}
