import { PrismaClient, PaymentMethod } from '@prisma/client'

const prisma = new PrismaClient()

async function testPaymentIntegration() {
    console.log('🧪 Test d\'intégration des moyens de paiement via API...\n')

    // Get a test client
    const client = await prisma.client.findFirst({
        include: { user: true }
    })

    if (!client) {
        console.error('❌ Aucun client trouvé.')
        return
    }

    console.log(`👤 Client de test: ${client.user.name} (${client.id})\n`)

    const testMethods: PaymentMethod[] = ['WAVE', 'ORANGE_MONEY', 'VISA', 'MASTERCARD', 'CASH']

    for (const method of testMethods) {
        console.log(`--- Test: ${method} ---`)

        try {
            // Simulate API call to create ride
            const response = await fetch('http://localhost:3000/api/rides', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-test-bypass': 'true', // Bypass auth for testing
                },
                body: JSON.stringify({
                    clientId: client.id,
                    pickupLat: 14.7167,
                    pickupLng: -17.4677,
                    pickupAddress: `Test Pickup ${method}`,
                    dropoffLat: 14.7267,
                    dropoffLng: -17.4777,
                    dropoffAddress: `Test Dropoff ${method}`,
                    type: 'VTC_AXEL',
                    paymentMethod: method,
                    estimatedDuration: 12,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                console.error(`❌ Erreur API: ${data.error || 'Erreur inconnue'}`)
                continue
            }

            // Check if payment was created
            if (data.payment) {
                console.log(`✅ Succès: Course créée avec paiement ${method}`)
                console.log(`   - Ride ID: ${data.ride.id}`)
                console.log(`   - Payment ID: ${data.payment.id}`)
                console.log(`   - Montant: ${data.payment.amount} FCFA`)
                console.log(`   - Frais: Wave=${data.payment.fees.waveFee}, Orange=${data.payment.fees.orangeFee}, Stripe=${data.payment.fees.stripeFee}`)
                console.log(`   - Commission Green T: ${data.payment.fees.greenTCommission} FCFA`)
                console.log(`   - Revenus chauffeur: ${data.payment.fees.driverEarnings} FCFA`)

                if (data.payment.paymentUrl) {
                    console.log(`   - URL de paiement: ${data.payment.paymentUrl}`)
                }
                if (data.payment.externalReference) {
                    console.log(`   - Référence externe: ${data.payment.externalReference}`)
                }

                // Verify in database
                const payment = await prisma.payment.findUnique({
                    where: { id: data.payment.id }
                })

                if (payment) {
                    console.log(`   ✓ Paiement vérifié dans la base de données`)
                } else {
                    console.log(`   ⚠️ Paiement non trouvé dans la base de données`)
                }

                // Cleanup
                await prisma.payment.delete({ where: { id: data.payment.id } })
                await prisma.ride.delete({ where: { id: data.ride.id } })
                console.log(`   🧹 Nettoyage effectué`)
            } else {
                console.error(`❌ Échec: Aucun paiement créé pour ${method}`)
            }
        } catch (error: any) {
            console.error(`❌ Erreur lors du test ${method}:`, error.message)
        }

        console.log('')
    }

    console.log('--- Fin des tests ---')
}

testPaymentIntegration()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
