import { useState, useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { logger } from '@/lib/logger'
import { Ride, User, DriverEarnings } from '@/types/axel'


export function useDriverActions(user: User | null) {
    const [driverOnline, setDriverOnline] = useState(true)
    const [boostMode, setBoostMode] = useState(false)
    const [pendingRides, setPendingRides] = useState<Ride[]>([])
    const [currentRide, setCurrentRide] = useState<Ride | null>(null)
    const [driverEarnings, setDriverEarnings] = useState<DriverEarnings | null>(null)

    const fetchPendingRides = useCallback(async () => {
        try {
            const response = await fetch('/api/rides?status=REQUESTED')
            const data = await response.json()
            if (response.ok) setPendingRides(data.rides || [])
        } catch (error) {
            logger.error(error)
        }
    }, [])

    const refreshDriverEarnings = useCallback(async () => {
        if (!user?.driverId) return
        try {
            const response = await fetch(`/api/drivers/${user.driverId}`)
            const data = await response.json()
            if (response.ok) setDriverEarnings(data.driver)
        } catch (error) {
            logger.error(error)
        }
    }, [user?.driverId])

    // Polling automatique pour les nouvelles courses
    useEffect(() => {
        if (!driverOnline) return

        fetchPendingRides()
        const interval = setInterval(fetchPendingRides, 5000)

        return () => clearInterval(interval)
    }, [driverOnline, fetchPendingRides])

    const handleAcceptRide = async (rideId: string) => {
        if (!user?.driverId) return
        try {
            const response = await fetch(`/api/rides/${rideId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'accept', driverId: user.driverId }),
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error)
            toast.success('Course acceptée')
            setCurrentRide(data.ride)
            setPendingRides(prev => prev.filter(r => r.id !== rideId))
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
        }
    }

    const updateRideStatus = async (rideId: string, action: 'arrived' | 'start' | 'complete') => {
        try {
            const response = await fetch(`/api/rides/${rideId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action }),
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error)

            if (action === 'complete') {
                toast.success('Course terminée')
                setCurrentRide(null)
                refreshDriverEarnings()
            } else {
                toast.success('Statut mis à jour')
                setCurrentRide(data.ride)
            }
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
        }
    }

    const handleCallClient = (rideId: string) => {
        const ride = currentRide?.id === rideId ? currentRide : pendingRides.find(r => r.id === rideId)
        const phone = ride?.client?.user?.phone
        if (phone) {
            toast.info(`Appel du client: ${phone}`)
            window.location.href = `tel:${phone}`
        } else {
            toast.error('Numéro de téléphone du client non disponible')
        }
    }

    const handleDeclineRide = (rideId: string) => {
        setPendingRides(prev => prev.filter(r => r.id !== rideId))
        toast.info('Course refusée localement')
    }

    return {
        driverOnline, setDriverOnline,
        boostMode, setBoostMode,
        pendingRides, currentRide, setCurrentRide,
        driverEarnings, fetchPendingRides, refreshDriverEarnings,
        handleAcceptRide, updateRideStatus, handleCallClient, handleDeclineRide
    }
}
