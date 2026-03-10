import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { logger } from '@/lib/logger'
import { User } from '@/types/axel'

export function useDashboardAuth() {
    const router = useRouter()
    const { data: session, status: sessionStatus } = useSession()
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    const checkAuth = React.useCallback(async () => {
        const userData = localStorage.getItem('axel_user')
        if (!userData) {
            router.push('/login')
            return
        }

        let userObj = JSON.parse(userData) as User

        // Support legacy and NextAuth sync
        const updateIfNeeded = async () => {
            let needUpdate = false

            if (userObj.role === 'CLIENT' && !userObj.clientId && userObj.email) {
                try {
                    const response = await fetch('/api/clients')
                    if (response.ok) {
                        const data = await response.json()
                        const client = data.clients?.find((c: any) => c.user?.email === userObj.email)
                        if (client) {
                            userObj.clientId = client.id
                            needUpdate = true
                        }
                    }
                } catch (e) {
                    logger.error(e)
                }
            }

            if (userObj.role === 'DRIVER' && !userObj.driverId && userObj.email) {
                try {
                    const response = await fetch('/api/drivers')
                    if (response.ok) {
                        const data = await response.json()
                        const driver = data.drivers?.find((d: any) => d.user?.email === userObj.email)
                        if (driver) {
                            userObj.driverId = driver.id
                            needUpdate = true
                        }
                    }
                } catch (e) {
                    logger.error(e)
                }
            }

            if (needUpdate) {
                localStorage.setItem('axel_user', JSON.stringify(userObj))
            }
        }

        await updateIfNeeded()
        setUser(userObj)
        setLoading(false)
    }, [router])

    useEffect(() => {
        if (sessionStatus === 'loading') return

        if (sessionStatus === 'unauthenticated' && !localStorage.getItem('axel_user')) {
            router.push('/login')
            return
        }

        if (sessionStatus === 'authenticated' && session?.user) {
            setUser(session.user as any)
            setLoading(false)
        } else {
            checkAuth()
        }
    }, [sessionStatus, session, router, checkAuth])

    const handleLogout = async () => {
        localStorage.removeItem('axel_user')
        localStorage.removeItem('axel_token')
        await signOut({ redirect: false })
        toast.success('Déconnexion réussie')
        router.push('/login')
    }

    return { user, loading, handleLogout }
}
