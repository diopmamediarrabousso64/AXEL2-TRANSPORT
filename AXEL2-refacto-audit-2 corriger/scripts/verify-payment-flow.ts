import { PrismaClient, PaymentMethod, RideStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function verifyPaymentFlow() {
    console.log('🔍 Vérification du flux de paiement...')

    const client = await prisma.client.findFirst({
        include: { user: true }
    })

    if (!client) {
        console.error('❌ Aucun client trouvé.')
        return
    }

    const testMethods: PaymentMethod[] = ['WAVE', 'ORANGE_MONEY', 'VISA']

    for (const method of testMethods) {
        console.log(`\n--- Test du flux pour: ${method} ---`)

        // 1. Créer une course
        console.log(`1. Création d'une course avec ${method}...`)
        const ride = await prisma.ride.create({
            data: {
                clientId: client.id,
                pickupLat: 14.7,
                pickupLng: -17.4,
                pickupAddress: 'Départ Test',
                dropoffLat: 14.8,
                dropoffLng: -17.5,
                dropoffAddress: 'Arrivée Test',
                basePrice: 5000,
                finalPrice: 5000,
                greenTCommission: 600,
                paymentMethod: method,
                paymentStatus: 'PENDING',
                status: 'REQUESTED'
            }
        })

        // 2. Vérifier si un enregistrement Payment a été créé (ce qui devrait être fait par l'API normalement)
        console.log(`2. Vérification de l'existence d'un enregistrement Payment pour le Ride ${ride.id}...`)
        const payment = await prisma.payment.findFirst({
            where: { rideId: ride.id }
        })

        if (payment) {
            console.log(`✅ Succès: Enregistrement Payment trouvé (ID: ${payment.id})`)
        } else {
            console.log(`❌ Échec: Aucun enregistrement Payment trouvé pour ce ride. La méthode n'est pas "fonctionnelle".`)
        }

        // Nettoyage
        if (payment) await prisma.payment.delete({ where: { id: payment.id } })
        await prisma.ride.delete({ where: { id: ride.id } })
    }

    console.log('\n--- Fin de la vérification ---')
}

verifyPaymentFlow()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
