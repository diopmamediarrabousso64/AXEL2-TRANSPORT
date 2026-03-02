
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET(_request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session) {
            return NextResponse.json({ error: "Pas de session active" }, { status: 401 })
        }

        const userId = session.user.id

        // Recherche approfondie
        const user = await db.user.findUnique({
            where: { id: userId },
            include: {
                driver: true,
                client: true
            }
        })

        return NextResponse.json({
            session: {
                user: session.user,
                expires: session.expires
            },
            database: {
                userFound: !!user,
                role: user?.role,
                driverProfile: user?.driver ? {
                    id: user.driver.id,
                    status: user.driver.status
                } : null,
                clientProfile: user?.client ? {
                    id: user.client.id
                } : null
            },
            diagnostics: {
                isDriverMissing: user?.role === 'DRIVER' && !user?.driver,
                isClientMissing: user?.role === 'CLIENT' && !user?.client
            }
        })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
