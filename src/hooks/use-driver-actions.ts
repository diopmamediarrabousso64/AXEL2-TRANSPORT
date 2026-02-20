import { useState, useCallback } from 'react'
import { toast } from 'sonner'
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
            console.error(error)
        }
    }, [])

    const refreshDriverEarnings = useCallback(async () => {
        if (!user?.driverId) return
        try {
            const response = await fetch(`/api/drivers/${user.driverId}`)
            const data = await response.json()
            if (response.ok) setDriverEarnings(data.driver)
        } catch (error) {
            console.error(error)
        }
    }, [user?.driverId])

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

    return {
        driverOnline, setDriverOnline,
        boostMode, setBoostMode,
        pendingRides, currentRide, setCurrentRide,
        driverEarnings, fetchPendingRides, refreshDriverEarnings,
        handleAcceptRide, updateRideStatus
    }
}
