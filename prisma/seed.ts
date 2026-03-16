import { PrismaClient, UserRole, UserStatus, DriverStatus, VehicleType, RideStatus, RideType, PaymentMethod, AlertType, AlertSeverity } from '@prisma/client'
import * as fs from 'fs'

const prisma = new PrismaClient()

async function hashPassword(password: string): Promise<string> {
  // Simple hash for demo - in production use bcrypt
  return `HASH_${password}`
}

async function main() {
  try {
    fs.writeFileSync('seed_log.txt', 'Seed started\n')
  } catch (e) { console.error('Failed to write log', e) }

  console.log('🌱 Seeding AXEL Database - GREEN T SARL')
  console.log('='.repeat(50))

  // Clean existing data
  console.log('🧹 Cleaning existing data...')
  // Clean existing data
  console.log('🧹 Cleaning existing data...')
  await prisma.locationHistory.deleteMany()
  await prisma.locationUpdate.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.payout.deleteMany()
  await prisma.earningsRecord.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.securityAlert.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.rideHistory.deleteMany()
  await prisma.ride.deleteMany()
  await prisma.driver.deleteMany()
  await prisma.client.deleteMany()
  await prisma.promotion.deleteMany()
  await prisma.systemHealth.deleteMany()
  await prisma.gLMAuditReport.deleteMany()
  await prisma.demandZone.deleteMany()
  await prisma.pricingHistory.deleteMany()
  await prisma.weatherData.deleteMany()
  await prisma.user.deleteMany()

  console.log('✅ Clean complete\n')

  // ================== ADMIN ==================
  console.log('👤 Creating Admin User...')
  const admin = await prisma.user.create({
    data: {
      email: 'boss@greent.sn',
      passwordHash: await hashPassword('GreenT_Axel_2026'),
      name: 'Admin Green T',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      phone: '+221 77 000 00 00',
    },
  })
  console.log(`✅ Admin created: ${admin.email}\n`)

  // ================== CLIENTS ==================
  console.log('👥 Creating Clients...')

  const clientUser = await prisma.user.create({
    data: {
      email: 'client.test@axel.sn',
      passwordHash: await hashPassword('Client1234'),
      name: 'Client Test',
      role: UserRole.CLIENT,
      status: UserStatus.ACTIVE,
      phone: '+221 77 111 11 11',
    },
  })

  const client = await prisma.client.create({
    data: {
      userId: clientUser.id,
      stripeCustomerId: 'cus_test_stripe',
      wavePhoneNumber: '+221 77 111 11 11',
      orangeMoneyPhone: '+221 77 111 11 11',
      defaultLat: 14.7167,
      defaultLng: -17.4677,
      defaultAddress: 'Dakar Plateau',
      loyaltyPoints: 150,
      totalRides: 25,
      totalSpent: 25000000, // 250,000 FCFA in cents
    },
  })

  // Additional test clients
  const clientsData = [
    {
      email: 'client1@axel.sn',
      name: 'Amadou Diallo',
      phone: '+221 77 222 22 22',
      address: 'Sacré-Cœur, Dakar',
      loyaltyPoints: 500,
      totalRides: 80,
    },
    {
      email: 'client2@axel.sn',
      name: 'Fatou Sow',
      phone: '+221 77 333 33 33',
      address: 'Yoff, Dakar',
      loyaltyPoints: 200,
      totalRides: 35,
    },
    {
      email: 'client3@axel.sn',
      name: 'Moustapha Fall',
      phone: '+221 78 444 44 44',
      address: 'Mermoz, Dakar',
      loyaltyPoints: 1000,
      totalRides: 150,
    },
  ]

  for (const c of clientsData) {
    const user = await prisma.user.create({
      data: {
        email: c.email,
        passwordHash: await hashPassword('Client1234'),
        name: c.name,
        role: UserRole.CLIENT,
        status: UserStatus.ACTIVE,
        phone: c.phone,
      },
    })

    await prisma.client.create({
      data: {
        userId: user.id,
        wavePhoneNumber: c.phone,
        defaultAddress: c.address,
        loyaltyPoints: c.loyaltyPoints,
        totalRides: c.totalRides,
        totalSpent: c.totalRides * 80000, // avg 800 FCFA per ride
      },
    })
  }

  console.log(`✅ ${4 + clientsData.length} clients created\n`)

  // ================== DRIVERS ==================
  console.log('🚗 Creating Drivers...')

  const driverUser = await prisma.user.create({
    data: {
      email: 'driver.test@axel.sn',
      passwordHash: await hashPassword('Drive1234'),
      name: 'Driver Test',
      role: UserRole.DRIVER,
      status: UserStatus.ACTIVE,
      phone: '+221 77 555 55 55',
    },
  })

  const driver = await prisma.driver.create({
    data: {
      userId: driverUser.id,
      vehicleType: VehicleType.VTC_AXEL,
      licensePlate: 'DK 1234 AB',
      vehicleModel: 'Toyota Corolla 2022',
      vehicleColor: 'Blanc',
      status: DriverStatus.ONLINE,
      currentLat: 14.7167,
      currentLng: -17.4677,
      lastLocationUpdate: new Date(),
      earnings: 250000, // 2,500 FCFA in cents
      availableBalance: 150000, // 1,500 FCFA
      pendingBalance: 100000, // 1,000 FCFA
      wavePhoneNumber: '+221 77 555 55 55',
      documentsVerified: true,
      rating: 4.8,
      totalRides: 150,
    },
  })

  // Additional test drivers
  const driversData = [
    {
      email: 'driver1@axel.sn',
      name: 'Ibrahima Ndiaye',
      phone: '+221 77 666 66 66',
      licensePlate: 'DK 5678 CD',
      vehicle: 'Hyundai Accent 2021',
      color: 'Gris',
      type: VehicleType.VTC_AXEL,
      status: DriverStatus.ONLINE,
      earnings: 450000,
      rating: 4.9,
      totalRides: 280,
      lat: 14.6928,
      lng: -17.4467,
    },
    {
      email: 'driver2@axel.sn',
      name: 'Mame Diarra',
      phone: '+221 78 777 77 77',
      licensePlate: 'DK 9012 EF',
      vehicle: 'Dacia Logan 2022',
      color: 'Jaune',
      type: VehicleType.TAXI_JAUNE,
      status: DriverStatus.ONLINE,
      earnings: 380000,
      rating: 4.7,
      totalRides: 320,
      lat: 14.7150,
      lng: -17.4850,
    },
    {
      email: 'driver3@axel.sn',
      name: 'Pape Malick',
      phone: '+221 76 888 88 88',
      licensePlate: 'DK 3456 GH',
      vehicle: 'Toyota Vitz 2020',
      color: 'Noir',
      type: VehicleType.VTC_AXEL,
      status: DriverStatus.ONLINE,
      earnings: 520000,
      rating: 4.6,
      totalRides: 200,
      lat: 14.7200,
      lng: -17.4500,
    },
    {
      email: 'driver4@axel.sn',
      name: 'Aminata Ba',
      phone: '+221 77 999 99 99',
      licensePlate: 'DK 7890 IJ',
      vehicle: 'Kia Rio 2021',
      color: 'Blanc',
      type: VehicleType.VTC_AXEL,
      status: DriverStatus.ON_RIDE,
      earnings: 410000,
      rating: 4.8,
      totalRides: 180,
      lat: 14.6950,
      lng: -17.4600,
    },
  ]

  for (const d of driversData) {
    const user = await prisma.user.create({
      data: {
        email: d.email,
        passwordHash: await hashPassword('Drive1234'),
        name: d.name,
        role: UserRole.DRIVER,
        status: UserStatus.ACTIVE,
        phone: d.phone,
      },
    })

    await prisma.driver.create({
      data: {
        userId: user.id,
        vehicleType: d.type,
        licensePlate: d.licensePlate,
        vehicleModel: d.vehicle,
        vehicleColor: d.color,
        status: d.status,
        currentLat: d.lat,
        currentLng: d.lng,
        lastLocationUpdate: new Date(),
        earnings: d.earnings,
        availableBalance: d.earnings * 0.7,
        pendingBalance: d.earnings * 0.3,
        wavePhoneNumber: d.phone,
        documentsVerified: true,
        rating: d.rating,
        totalRides: d.totalRides,
      },
    })
  }

  console.log(`✅ ${1 + driversData.length} drivers created\n`)

  // ================== RIDES ==================
  console.log('🚖 Creating Rides...')
  const createdRides: any[] = []

  const ridesData = [
    {
      clientId: client.id,
      driverId: driver.id,
      type: RideType.VTC_AXEL,
      status: RideStatus.IN_PROGRESS,
      pickupLat: 14.7167,
      pickupLng: -17.4677,
      pickupAddress: 'Dakar Plateau',
      dropoffLat: 14.6928,
      dropoffLng: -17.4467,
      dropoffAddress: 'Sacré-Cœur',
      basePrice: 25000, // 250 FCFA
      finalPrice: 30000, // 300 FCFA (with weather)
      greenTCommission: 3600, // 12% of 300 FCFA
      paymentMethod: PaymentMethod.WAVE,
      paymentStatus: 'COMPLETED',
      weatherCondition: 'rain',
      weatherImpact: true,
      estimatedDuration: 900,
      clientRating: 5,
      driverRating: 5,
    },
    {
      clientId: client.id,
      driverId: driver.id,
      type: RideType.VTC_AXEL,
      status: RideStatus.COMPLETED,
      pickupLat: 14.6928,
      pickupLng: -17.4467,
      pickupAddress: 'Sacré-Cœur',
      dropoffLat: 14.7200,
      dropoffLng: -17.4500,
      dropoffAddress: 'Mermoz',
      basePrice: 20000,
      finalPrice: 20000,
      greenTCommission: 2400,
      paymentMethod: PaymentMethod.VISA,
      paymentStatus: 'COMPLETED',
      weatherCondition: 'clear',
      weatherImpact: false,
      estimatedDuration: 600,
      actualDuration: 580,
      clientRating: 4,
      driverRating: 5,
      completedAt: new Date(Date.now() - 86400000), // 1 day ago
    },
    {
      clientId: client.id,
      type: RideType.INTERMODAL,
      status: RideStatus.REQUESTED,
      pickupLat: 14.7150,
      pickupLng: -17.4850,
      pickupAddress: 'Gare de Colobane',
      dropoffLat: 14.6928,
      dropoffLng: -17.4467,
      dropoffAddress: 'Sacré-Cœur',
      basePrice: 15000,
      finalPrice: 18000,
      greenTCommission: 2160,
      paymentMethod: PaymentMethod.ORANGE_MONEY,
      paymentStatus: 'PENDING',
      weatherCondition: 'cloudy',
      weatherImpact: false,
      estimatedDuration: 720,
      trainStation: 'Colobane',
      busStop: 'Sacré-Cœur',
    },
  ]

  for (const r of ridesData) {
    const ride = await prisma.ride.create({
      data: {
        ...r,
        requestedAt: new Date(Date.now() - Math.random() * 86400000),
      },
    })
    createdRides.push(ride)

    // Add ride history for completed rides
    if (r.status === RideStatus.COMPLETED && r.completedAt) {
      await prisma.rideHistory.create({
        data: {
          clientId: r.clientId,
          rideId: ride.id,
          rideType: r.type,
          pickupAddress: r.pickupAddress,
          dropoffAddress: r.dropoffAddress,
          price: r.finalPrice,
          paymentMethod: r.paymentMethod,
          status: r.status,
          completedAt: r.completedAt,
        },
      })
    }
  }

  console.log(`✅ ${ridesData.length} rides created\n`)

  // ================== EARNINGS RECORDS ==================
  console.log('💰 Creating Earnings Records...')

  const earningsData = [
    { driverId: driver.id, amount: 30000, commission: 3600, netEarnings: 26400 },
    { driverId: driver.id, amount: 20000, commission: 2400, netEarnings: 17600 },
    { driverId: driver.id, amount: 25000, commission: 3000, netEarnings: 22000 },
  ]

  for (const e of earningsData) {
    await prisma.earningsRecord.create({
      data: {
        ...e,
        createdAt: new Date(Date.now() - Math.random() * 86400000 * 7),
      },
    })
  }

  console.log(`✅ ${earningsData.length} earnings records created\n`)

  // ================== WEATHER DATA ==================
  console.log('🌤️ Creating Weather Data...')

  await prisma.weatherData.create({
    data: {
      location: 'dakar',
      condition: 'rain',
      temperature: 28,
      humidity: 85,
      windSpeed: 15,
      priceImpact: true,
      surcharge: 20, // +20%
      recordedAt: new Date(),
    },
  })

  await prisma.weatherData.create({
    data: {
      location: 'dakar',
      condition: 'clear',
      temperature: 32,
      humidity: 65,
      windSpeed: 10,
      priceImpact: false,
      surcharge: 0,
      recordedAt: new Date(Date.now() - 3600000), // 1 hour ago
    },
  })

  console.log('✅ Weather data created\n')

  // ================== PRICING HISTORY ==================
  console.log('💵 Creating Pricing History...')

  const zones = ['dakar-plateau', 'sacre-coeur', 'yoff', 'mermoz', 'almadies']

  for (const zone of zones) {
    await prisma.pricingHistory.create({
      data: {
        zone,
        basePrice: 20000, // 200 FCFA per km
        competitorPrice: 21000, // Yango 210 FCFA
        currentPrice: 19950, // 5% less than Yango
        weatherModifier: 1.2,
        demandModifier: 1.1,
        recordedAt: new Date(),
      },
    })
  }

  console.log(`✅ Pricing history for ${zones.length} zones created\n`)

  // ================== DEMAND ZONES ==================
  console.log('🗺️ Creating Demand Zones...')

  const demandZones = [
    { name: 'Dakar Plateau', lat: 14.7167, lng: -17.4677, demand: 'HIGH', drivers: 15, requests: 22 },
    { name: 'Sacré-Cœur', lat: 14.6928, lng: -17.4467, demand: 'MEDIUM', drivers: 12, requests: 10 },
    { name: 'Yoff', lat: 14.7472, lng: -17.5064, demand: 'LOW', drivers: 8, requests: 3 },
    { name: 'Mermoz', lat: 14.7200, lng: -17.4500, demand: 'MEDIUM', drivers: 10, requests: 8 },
    { name: 'Almadies', lat: 14.7417, lng: -17.4839, demand: 'CRITICAL', drivers: 5, requests: 18 },
    { name: 'Colobane', lat: 14.6856, lng: -17.4672, demand: 'HIGH', drivers: 18, requests: 25 },
  ]

  for (const z of demandZones) {
    await prisma.demandZone.create({
      data: {
        name: z.name,
        centerLat: z.lat,
        centerLng: z.lng,
        radius: 2000, // 2km
        demandLevel: z.demand,
        activeDrivers: z.drivers,
        pendingRequests: z.requests,
        lastUpdated: new Date(),
      },
    })
  }

  console.log(`✅ ${demandZones.length} demand zones created\n`)

  // ================== PROMOTIONS ==================
  console.log('🎁 Creating Promotions...')

  await prisma.promotion.create({
    data: {
      code: 'BIENVENUE20',
      description: '20% de réduction sur votre première course',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      maxUses: 1000,
      currentUses: 150,
      validFrom: new Date('2024-01-01'),
      validTo: new Date('2026-12-31'),
      targetClientType: 'NEW',
      active: true,
    },
  })

  await prisma.promotion.create({
    data: {
      code: 'PLUIE10',
      description: '10% de réduction par temps de pluie',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      maxUses: null,
      currentUses: 320,
      validFrom: new Date('2024-06-01'),
      validTo: new Date('2026-06-01'),
      targetClientType: 'ALL',
      active: true,
    },
  })

  await prisma.promotion.create({
    data: {
      code: 'HEURESCREUSES',
      description: '500 FCFA de réduction en heures creuses (10h-14h)',
      discountType: 'FIXED',
      discountValue: 50000, // 500 FCFA
      maxUses: null,
      currentUses: 89,
      validFrom: new Date('2024-01-01'),
      validTo: new Date('2026-12-31'),
      targetClientType: 'ACTIVE',
      active: true,
    },
  })

  console.log('✅ 3 promotions created\n')

  // ================== NOTIFICATIONS ==================
  console.log('🔔 Creating Notifications...')

  const notifications = [
    { type: 'PROMO', title: 'Offre spéciale !', message: 'Profitez de 20% de réduction avec BIENVENUE20' },
    { type: 'RIDE_UPDATE', title: 'Course terminée', message: 'Votre course de Sacré-Cœur à Mermoz est terminée' },
    { type: 'SYSTEM', title: 'Météo-Confort activé', message: 'Temps pluvieux : option confort activée sur vos courses' },
  ]

  for (const n of notifications) {
    await prisma.notification.create({
      data: {
        clientId: client.id,
        type: n.type,
        title: n.title,
        message: n.message,
      },
    })
  }

  console.log(`✅ ${notifications.length} notifications created\n`)

  // ================== SECURITY ALERTS ==================
  console.log('🚨 Creating Security Alerts...')

  await prisma.securityAlert.create({
    data: {
      userId: admin.id,
      type: AlertType.PAYMENT_FAILURE,
      severity: AlertSeverity.MEDIUM,
      description: 'Tentative de paiement échouée - Carte rejetée',
      actionTaken: 'Notification envoyée au client',
      resolvedAt: new Date(),
    },
  })

  await prisma.securityAlert.create({
    data: {
      type: AlertType.PROMO_ABUSE,
      severity: AlertSeverity.LOW,
      description: 'Utilisation suspecte de code promotionnel',
    },
  })

  console.log('✅ 2 security alerts created\n')

  // ================== AUDIT LOGS ==================
  console.log('📋 Creating Audit Logs...')

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'LOGIN',
      resource: 'Auth',
      details: 'Admin logged in successfully',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
    },
  })

  await prisma.auditLog.create({
    data: {
      userId: clientUser.id,
      action: 'RIDE_REQUEST',
      resource: 'Ride',
      resourceId: createdRides[0].id,
      details: 'New ride requested',
      ipAddress: '192.168.1.101',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16)',
    },
  })

  await prisma.auditLog.create({
    data: {
      userId: driverUser.id,
      action: 'STATUS_UPDATE',
      resource: 'Driver',
      resourceId: driver.id,
      details: 'Driver status changed to ONLINE',
      ipAddress: '192.168.1.102',
      userAgent: 'Mozilla/5.0 (Android 14)',
    },
  })

  console.log('✅ 3 audit logs created\n')

  // ================== SYSTEM HEALTH ==================
  console.log('🏥 Creating System Health...')

  await prisma.systemHealth.create({
    data: {
      overallScore: 95,
      apiHealth: 98,
      databaseHealth: 100,
      mobileHealth: 92,
      securityHealth: 95,
      activeDrivers: 18,
      activeRides: 12,
      pendingPayments: 5,
      lastUpdatedAt: new Date(),
    },
  })

  console.log('✅ System health record created\n')

  // ================== GLM AUDIT REPORTS ==================
  console.log('🤖 Creating GLM Audit Reports...')

  await prisma.gLMAuditReport.create({
    data: {
      checkType: 'API_TEST',
      resourceName: 'RideAPI',
      passed: true,
      score: 98,
      details: JSON.stringify({
        totalTests: 50,
        passed: 49,
        failed: 1,
      }),
      issues: JSON.stringify([
        { level: 'warning', message: 'Response time > 500ms on peak hours' },
      ]),
    },
  })

  await prisma.gLMAuditReport.create({
    data: {
      checkType: 'UI_TEST',
      resourceName: 'ClientDashboard',
      passed: true,
      score: 95,
      details: JSON.stringify({
        totalButtons: 42,
        tested: 42,
        functional: 42,
      }),
    },
  })

  await prisma.gLMAuditReport.create({
    data: {
      checkType: 'PRICE_CONSISTENCY',
      resourceName: 'DynamicPricer',
      passed: true,
      score: 99,
      details: JSON.stringify({
        priceAccuracy: '99.2%',
        competitorComparison: '5% below Yango',
        marginProtected: true,
      }),
    },
  })

  await prisma.gLMAuditReport.create({
    data: {
      checkType: 'PAYMENT_VERIFICATION',
      resourceName: 'PayMaster',
      passed: true,
      score: 97,
      details: JSON.stringify({
        totalTransactions: 1250,
        successful: 1225,
        failed: 25,
        successRate: '98%',
      }),
    },
  })

  console.log('✅ 4 GLM audit reports created\n')

  // ================== PAYOUTS ==================
  console.log('💸 Creating Payouts...')

  await prisma.payout.create({
    data: {
      driverId: driver.id,
      amount: 50000,
      method: 'WAVE',
      status: 'COMPLETED',
      reference: 'PAYOUT-WAVE-001',
      processedAt: new Date(Date.now() - 86400000 * 2),
    },
  })

  await prisma.payout.create({
    data: {
      driverId: driver.id,
      amount: 75000,
      method: 'WAVE',
      status: 'PROCESSING',
      reference: 'PAYOUT-WAVE-002',
    },
  })

  console.log('✅ 2 payouts created\n')

  // ================== LOCATION HISTORY ==================
  console.log('📍 Creating Location History...')

  // Simulate driver location history
  const driverPositions = [
    { lat: 14.7167, lng: -17.4677 },
    { lat: 14.7150, lng: -17.4650 },
    { lat: 14.7133, lng: -17.4623 },
    { lat: 14.7117, lng: -17.4597 },
    { lat: 14.7100, lng: -17.4570 },
    { lat: 14.7083, lng: -17.4543 },
    { lat: 14.7067, lng: -17.4517 },
    { lat: 14.7050, lng: -17.4490 },
    { lat: 14.7033, lng: -17.4463 },
    { lat: 14.7017, lng: -17.4437 },
  ]

  for (let i = 0; i < driverPositions.length; i++) {
    await prisma.locationHistory.create({
      data: {
        driverId: driver.id,
        latitude: driverPositions[i].lat,
        longitude: driverPositions[i].lng,
        heading: 45 + i * 5,
        speed: 25 + Math.random() * 10,
        accuracy: 5,
        timestamp: new Date(Date.now() - (driverPositions.length - i) * 5000), // Every 5 seconds
      },
    })
  }

  console.log(`✅ ${driverPositions.length} location history points created\n`)

  // ================== SUMMARY ==================
  console.log('='.repeat(50))
  console.log('✨ AXEL Database Seeding Complete!')
  console.log('='.repeat(50))
  console.log('\n📊 Summary:')
  console.log(`   👤 Admin: 1`)
  console.log(`   👥 Clients: ${1 + clientsData.length}`)
  console.log(`   🚗 Drivers: ${1 + driversData.length}`)
  console.log(`   🚖 Rides: ${ridesData.length}`)
  console.log(`   💰 Earnings Records: ${earningsData.length}`)
  console.log(`   🌤️ Weather Data: 2`)
  console.log(`   💵 Pricing History: ${zones.length} zones`)
  console.log(`   🗺️ Demand Zones: ${demandZones.length}`)
  console.log(`   🎁 Promotions: 3`)
  console.log(`   🔔 Notifications: ${notifications.length}`)
  console.log(`   🚨 Security Alerts: 2`)
  console.log(`   📋 Audit Logs: 3`)
  console.log(`   🏥 System Health: 1`)
  console.log(`   🤖 GLM Audit Reports: 4`)
  console.log(`   💸 Payouts: 2`)
  console.log(`   📍 Location History: ${driverPositions.length} points`)
  console.log('\n🔐 Test Credentials:')
  console.log(`   Admin: boss@greent.sn / GreenT_Axel_2026`)
  console.log(`   Client: client.test@axel.sn / Client1234`)
  console.log(`   Driver: driver.test@axel.sn / Drive1234`)
  console.log('\n✅ READY FOR OPERATION')
  console.log('='.repeat(50))
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
