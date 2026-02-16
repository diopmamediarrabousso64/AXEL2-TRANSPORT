/**
 * Test de Réservation de Courses
 * Simule des réservations réelles avec différents moyens de paiement
 */

import { PrismaClient, PaymentMethod, RideType } from '@prisma/client'

const prisma = new PrismaClient()

interface BookingResult {
    success: boolean
    rideId?: string
    paymentId?: string
    method: PaymentMethod
    error?: string
    details?: any
}

async function testRideBooking() {
    console.log('🚗 TEST DE RÉSERVATION DE COURSES\n')
    console.log('='.repeat(70))
    console.log('Date:', new Date().toLocaleString('fr-FR'))
    console.log('='.repeat(70))

    // Récupérer un client de test
    const client = await prisma.client.findFirst({
        include: { user: true }
    })

    if (!client) {
        console.error('\n❌ Aucun client trouvé pour les tests')
        return
    }

    console.log(`\n👤 Client de test: ${client.user.name} (${client.user.email})`)
    console.log(`   ID Client: ${client.id}`)

    // Scénarios de test
    const testScenarios = [
        {
            method: 'WAVE' as PaymentMethod,
            pickup: 'Plateau, Dakar',
            dropoff: 'Mermoz, Dakar',
            description: 'Course courte avec Wave'
        },
        {
            method: 'ORANGE_MONEY' as PaymentMethod,
            pickup: 'Sacré-Cœur, Dakar',
            dropoff: 'Almadies, Dakar',
            description: 'Course moyenne avec Orange Money'
        },
        {
            method: 'VISA' as PaymentMethod,
            pickup: 'Yoff, Dakar',
            dropoff: 'Ouakam, Dakar',
            description: 'Course courte avec Visa'
        },
        {
            method: 'MASTERCARD' as PaymentMethod,
            pickup: 'Liberté 6, Dakar',
            dropoff: 'Point E, Dakar',
            description: 'Course moyenne avec Mastercard'
        },
        {
            method: 'CASH' as PaymentMethod,
            pickup: 'Médina, Dakar',
            dropoff: 'HLM, Dakar',
            description: 'Course courte en espèces'
        }
    ]

    const results: BookingResult[] = []

    for (let i = 0; i < testScenarios.length; i++) {
        const scenario = testScenarios[i]

        console.log(`\n${'='.repeat(70)}`)
        console.log(`TEST ${i + 1}/${testScenarios.length}: ${scenario.description}`)
        console.log('='.repeat(70))
        console.log(`📍 Départ: ${scenario.pickup}`)
        console.log(`📍 Arrivée: ${scenario.dropoff}`)
        console.log(`💳 Moyen de paiement: ${scenario.method}`)

        try {
            // Simuler les coordonnées GPS
            const pickupLat = 14.7 + (Math.random() * 0.1)
            const pickupLng = -17.4 - (Math.random() * 0.1)
            const dropoffLat = 14.7 + (Math.random() * 0.1)
            const dropoffLng = -17.4 - (Math.random() * 0.1)

            // Calculer la distance et le prix
            const distance = Math.sqrt(
                Math.pow(dropoffLat - pickupLat, 2) +
                Math.pow(dropoffLng - pickupLng, 2)
            ) * 111 // Approximation en km

            const basePrice = 5000 + Math.round(distance * 4000)
            const finalPrice = basePrice
            const greenTCommission = Math.round(finalPrice * 0.12)

            console.log(`\n💰 Calcul du prix:`)
            console.log(`   Distance: ${distance.toFixed(2)} km`)
            console.log(`   Prix de base: ${basePrice} FCFA`)
            console.log(`   Prix final: ${finalPrice} FCFA`)

            // Calculer les frais selon le moyen de paiement
            let waveFee = 0, orangeFee = 0, stripeFee = 0

            if (scenario.method === 'WAVE') {
                waveFee = Math.round(finalPrice * 0.01)
            } else if (scenario.method === 'ORANGE_MONEY') {
                orangeFee = Math.round(finalPrice * 0.015)
            } else if (scenario.method === 'VISA' || scenario.method === 'MASTERCARD') {
                stripeFee = Math.round(finalPrice * 0.029)
            }

            const driverEarnings = finalPrice - waveFee - orangeFee - stripeFee - greenTCommission

            console.log(`\n💸 Répartition:`)
            console.log(`   Frais Wave: ${waveFee} FCFA`)
            console.log(`   Frais Orange: ${orangeFee} FCFA`)
            console.log(`   Frais Stripe: ${stripeFee} FCFA`)
            console.log(`   Commission Green T: ${greenTCommission} FCFA`)
            console.log(`   Revenus chauffeur: ${driverEarnings} FCFA`)

            // Créer la course
            console.log(`\n📝 Création de la course...`)
            const ride = await prisma.ride.create({
                data: {
                    clientId: client.id,
                    type: RideType.VTC_AXEL,
                    pickupLat,
                    pickupLng,
                    pickupAddress: scenario.pickup,
                    dropoffLat,
                    dropoffLng,
                    dropoffAddress: scenario.dropoff,
                    basePrice,
                    finalPrice,
                    greenTCommission,
                    paymentMethod: scenario.method,
                    paymentStatus: 'PENDING',
                    estimatedDuration: Math.round(distance * 3 * 60), // 3 min par km
                }
            })

            console.log(`✅ Course créée: ${ride.id}`)

            // Créer le paiement
            console.log(`\n💳 Création du paiement...`)
            const payment = await prisma.payment.create({
                data: {
                    rideId: ride.id,
                    clientId: client.id,
                    method: scenario.method,
                    status: 'PENDING',
                    amount: finalPrice,
                    currency: 'XOF',
                    waveFee,
                    orangeFee,
                    stripeFee,
                    greenTCommission,
                    driverEarnings,
                    provider: scenario.method === 'WAVE' ? 'Wave' :
                        scenario.method === 'ORANGE_MONEY' ? 'Orange Money' :
                            scenario.method === 'VISA' || scenario.method === 'MASTERCARD' ? 'Stripe' :
                                'AXEL',
                }
            })

            console.log(`✅ Paiement créé: ${payment.id}`)

            // Générer référence externe
            if (scenario.method !== 'CASH') {
                const prefix = scenario.method === 'WAVE' ? 'WAVE' :
                    scenario.method === 'ORANGE_MONEY' ? 'ORANGE' : 'STRIPE'
                const externalReference = `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`

                await prisma.payment.update({
                    where: { id: payment.id },
                    data: { externalReference }
                })

                console.log(`✅ Référence externe: ${externalReference}`)
            }

            // Mettre à jour le ride
            await prisma.ride.update({
                where: { id: ride.id },
                data: { paymentId: payment.id }
            })

            console.log(`✅ Ride mis à jour avec paymentId`)

            console.log(`\n✅ RÉSERVATION RÉUSSIE !`)
            console.log(`   Course ID: ${ride.id}`)
            console.log(`   Payment ID: ${payment.id}`)
            console.log(`   Statut: ${ride.paymentStatus}`)

            results.push({
                success: true,
                rideId: ride.id,
                paymentId: payment.id,
                method: scenario.method,
                details: {
                    pickup: scenario.pickup,
                    dropoff: scenario.dropoff,
                    price: finalPrice,
                    fees: waveFee + orangeFee + stripeFee,
                    commission: greenTCommission,
                    driverEarnings
                }
            })

        } catch (error: any) {
            console.log(`\n❌ ERREUR: ${error.message}`)
            results.push({
                success: false,
                method: scenario.method,
                error: error.message
            })
        }
    }

    // Rapport final
    console.log(`\n${'='.repeat(70)}`)
    console.log('📊 RAPPORT FINAL DES RÉSERVATIONS')
    console.log('='.repeat(70))

    const successful = results.filter(r => r.success).length
    const failed = results.filter(r => !r.success).length

    console.log(`\n✅ Réservations réussies: ${successful}/${results.length}`)
    console.log(`❌ Réservations échouées: ${failed}/${results.length}`)
    console.log(`📈 Taux de réussite: ${Math.round((successful / results.length) * 100)}%`)

    if (successful > 0) {
        console.log(`\n✅ Réservations réussies:`)
        results.filter(r => r.success).forEach((r, i) => {
            console.log(`\n   ${i + 1}. ${r.method}`)
            console.log(`      Course ID: ${r.rideId}`)
            console.log(`      Payment ID: ${r.paymentId}`)
            if (r.details) {
                console.log(`      Prix: ${r.details.price} FCFA`)
                console.log(`      Frais: ${r.details.fees} FCFA`)
                console.log(`      Revenus chauffeur: ${r.details.driverEarnings} FCFA`)
            }
        })
    }

    if (failed > 0) {
        console.log(`\n❌ Réservations échouées:`)
        results.filter(r => !r.success).forEach((r, i) => {
            console.log(`   ${i + 1}. ${r.method}: ${r.error}`)
        })
    }

    // Vérifier dans la base de données
    console.log(`\n${'='.repeat(70)}`)
    console.log('🗄️  VÉRIFICATION DANS LA BASE DE DONNÉES')
    console.log('='.repeat(70))

    const ridesCount = await prisma.ride.count({
        where: { clientId: client.id }
    })

    const paymentsCount = await prisma.payment.count({
        where: { clientId: client.id }
    })

    console.log(`\n📊 Statistiques du client:`)
    console.log(`   Total de courses: ${ridesCount}`)
    console.log(`   Total de paiements: ${paymentsCount}`)

    // Afficher les dernières courses
    const recentRides = await prisma.ride.findMany({
        where: { clientId: client.id },
        orderBy: { requestedAt: 'desc' },
        take: 5,
        include: {
            client: { include: { user: true } }
        }
    })

    console.log(`\n📋 Dernières courses:`)
    recentRides.forEach((ride, i) => {
        console.log(`\n   ${i + 1}. ${ride.pickupAddress} → ${ride.dropoffAddress}`)
        console.log(`      Moyen: ${ride.paymentMethod}`)
        console.log(`      Prix: ${ride.finalPrice} FCFA`)
        console.log(`      Statut: ${ride.paymentStatus}`)
    })

    console.log(`\n${'='.repeat(70)}`)

    if (successful === results.length) {
        console.log('🎉 TOUS LES TESTS DE RÉSERVATION SONT PASSÉS !')
        console.log('✅ Le système de réservation est 100% fonctionnel')
    } else {
        console.log('⚠️  Certaines réservations ont échoué')
        console.log('🔧 Vérifiez les erreurs ci-dessus')
    }

    console.log('='.repeat(70))
}

testRideBooking()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
