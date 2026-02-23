/**
 * Test Direct des Moyens de Paiement
 * Ce script teste directement la logique de création de paiement
 */

import { PrismaClient, PaymentMethod, RideType } from '@prisma/client'

const prisma = new PrismaClient()

async function testDirectPaymentCreation() {
    console.log('🔬 Test Direct de la Création de Paiements\n')

    const client = await prisma.client.findFirst({
        include: { user: true }
    })

    if (!client) {
        console.error('❌ Aucun client trouvé.')
        return
    }

    console.log(`👤 Client: ${client.user.name}\n`)

    const methods: PaymentMethod[] = ['WAVE', 'ORANGE_MONEY', 'VISA', 'MASTERCARD', 'CASH']

    for (const method of methods) {
        console.log(`\n${'='.repeat(60)}`)
        console.log(`Test: ${method}`)
        console.log('='.repeat(60))

        try {
            // Simuler les calculs de l'API
            const finalPrice = 5000
            const greenTCommission = Math.round(finalPrice * 0.12) // 12%

            let waveFee = 0
            let orangeFee = 0
            let stripeFee = 0

            if (method === 'WAVE') {
                waveFee = Math.round(finalPrice * 0.01) // 1%
            } else if (method === 'ORANGE_MONEY') {
                orangeFee = Math.round(finalPrice * 0.015) // 1.5%
            } else if (method === 'MASTERCARD' || method === 'VISA') {
                stripeFee = Math.round(finalPrice * 0.029) // 2.9%
            }

            const driverEarnings = finalPrice - waveFee - orangeFee - stripeFee - greenTCommission

            console.log('\n📊 Calculs:')
            console.log(`   Prix final: ${finalPrice} FCFA`)
            console.log(`   Frais Wave: ${waveFee} FCFA`)
            console.log(`   Frais Orange: ${orangeFee} FCFA`)
            console.log(`   Frais Stripe: ${stripeFee} FCFA`)
            console.log(`   Commission Green T: ${greenTCommission} FCFA`)
            console.log(`   Revenus chauffeur: ${driverEarnings} FCFA`)

            // Créer la course
            const ride = await prisma.ride.create({
                data: {
                    clientId: client.id,
                    type: RideType.VTC_AXEL,
                    pickupLat: 14.7167,
                    pickupLng: -17.4677,
                    pickupAddress: `Test ${method} - Départ`,
                    dropoffLat: 14.7267,
                    dropoffLng: -17.4777,
                    dropoffAddress: `Test ${method} - Arrivée`,
                    basePrice: finalPrice,
                    finalPrice: finalPrice,
                    greenTCommission: greenTCommission,
                    paymentMethod: method,
                    paymentStatus: 'PENDING',
                }
            })

            console.log(`\n✅ Course créée: ${ride.id}`)

            // Créer le paiement
            const payment = await prisma.payment.create({
                data: {
                    rideId: ride.id,
                    clientId: client.id,
                    method: method,
                    status: 'PENDING',
                    amount: finalPrice,
                    currency: 'XOF',
                    waveFee,
                    orangeFee,
                    stripeFee,
                    greenTCommission,
                    driverEarnings,
                    provider: method === 'WAVE' ? 'Wave' :
                        method === 'ORANGE_MONEY' ? 'Orange Money' :
                            method === 'VISA' || method === 'MASTERCARD' ? 'Stripe' :
                                'AXEL',
                },
            })

            console.log(`✅ Paiement créé: ${payment.id}`)

            // Générer référence externe
            let externalReference = null
            if (method === 'WAVE') {
                externalReference = `WAVE_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`
            } else if (method === 'ORANGE_MONEY') {
                externalReference = `ORANGE_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`
            } else if (method === 'VISA' || method === 'MASTERCARD') {
                externalReference = `STRIPE_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`
            }

            if (externalReference) {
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

            // Vérifier
            const verifyPayment = await prisma.payment.findUnique({
                where: { id: payment.id },
                include: { client: { include: { user: true } } }
            })

            if (verifyPayment) {
                console.log('\n✅ VÉRIFICATION RÉUSSIE')
                console.log(`   - Méthode: ${verifyPayment.method}`)
                console.log(`   - Statut: ${verifyPayment.status}`)
                console.log(`   - Montant: ${verifyPayment.amount} FCFA`)
                console.log(`   - Provider: ${verifyPayment.provider}`)
                console.log(`   - Référence: ${verifyPayment.externalReference || 'N/A'}`)
            }

            // Nettoyage
            await prisma.payment.delete({ where: { id: payment.id } })
            await prisma.ride.delete({ where: { id: ride.id } })
            console.log('\n🧹 Nettoyage effectué')

        } catch (error: any) {
            console.error(`\n❌ Erreur: ${error.message}`)
        }
    }

    console.log('\n' + '='.repeat(60))
    console.log('✅ TOUS LES TESTS TERMINÉS')
    console.log('='.repeat(60))
}

testDirectPaymentCreation()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
