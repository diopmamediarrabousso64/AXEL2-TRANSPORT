
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    const userId = 'cmlib3o4w000d700gycy207eu'
    console.log(`--- Diagnostic pour l'utilisateur ${userId} ---`)

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            driver: true,
            client: true
        }
    })

    if (!user) {
        console.log("ERREUR : Utilisateur non trouvé !")
        return
    }

    console.log("Utilisateur trouvé :")
    console.log(`- Email : ${user.email}`)
    console.log(`- Rôle : ${user.role}`)
    console.log(`- Status : ${user.status}`)
    console.log(`- Driver Profil : ${user.driver ? 'PRÉSENT (ID: ' + user.driver.id + ')' : 'ABSENT'}`)
    console.log(`- Client Profil : ${user.client ? 'PRÉSENT (ID: ' + user.client.id + ')' : 'ABSENT'}`)

    if (user.role === 'DRIVER' && !user.driver) {
        console.log("\n!!! ANOMALIE DÉTECTÉE : L'utilisateur a le rôle DRIVER mais pas de profil Driver associé.")

        // Tentative de trouver un chauffeur orphelin avec ce userId
        const orphanDriver = await prisma.driver.findFirst({
            where: { userId: userId }
        })

        if (orphanDriver) {
            console.log(`- Chauffeur trouvé via requête directe (ID: ${orphanDriver.id}) mais non lié dans l'include ?`)
        } else {
            console.log("- Aucun chauffeur trouvé en base pour ce userId.")
        }
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
