
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { VehicleType, DriverStatus } from '@prisma/client'

export async function GET(_request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session) {
            return NextResponse.json({ error: "Pas de session active. Veuillez vous connecter." }, { status: 401 })
        }

        const userId = session.user.id

        // Vérifier si le profil existe déjà
        const user = await db.user.findUnique({
            where: { id: userId },
            include: { driver: true }
        })

        if (!user) {
            return NextResponse.json({ error: "Utilisateur non trouvé en base" }, { status: 404 })
        }

        if (user.driver) {
            return NextResponse.json({ message: "Le profil chauffeur existe déjà", driverId: user.driver.id })
        }

        if (user.role !== 'DRIVER') {
            // On le force en DRIVER pour le test
            await db.user.update({
                where: { id: userId },
                data: { role: 'DRIVER' }
            })
        }
 
        // Création du profil chauffeur
        const newDriver = await db.driver.create({
            data: {
                userId: userId,
                vehicleType: VehicleType.VTC_AXEL,
                licensePlate: "DK-" + Math.floor(Math.random() * 9000 + 1000) + "-ABC",
                vehicleModel: "Peugeot 301",
                vehicleColor: "Blanc",
                status: DriverStatus.ONLINE,
                rating: 5.0,
                totalRides: 0,
                earnings: 0,
                availableBalance: 0,
                pendingBalance: 0,
                documentsVerified: true
            }
        })

        return NextResponse.json({
            message: "Profil chauffeur créé avec succès !",
            userId: userId,
            driverId: newDriver.id,
            instruction: "Veuillez vous déconnecter et vous reconnecter pour mettre à jour votre session."
        })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
