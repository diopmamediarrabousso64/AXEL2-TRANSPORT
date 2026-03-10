import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { logger } from '@/lib/logger'
import { Ride, User } from '@/types/axel'

export function useClientActions(user: User | null) {
    const [pickupAddress, setPickupAddress] = useState('Dakar Plateau')
    const [dropoffAddress, setDropoffAddress] = useState('')
    const [selectedRideType, setSelectedRideType] = useState<'VTC_AXEL' | 'TAXI_JAUNE' | 'INTERMODAL'>('VTC_AXEL')
    const [booking, setBooking] = useState(false)
    const [currentRide, setCurrentRide] = useState<Ride | null>(null)

    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('WAVE')

    // Charger la course active au chargement et par polling
    useEffect(() => {
        if (!user?.clientId) return

        const fetchActiveRide = async () => {
            try {
                // On cherche d'abord les courses REQUESTED ou IN_PROGRESS
                const statuses = ['REQUESTED', 'ACCEPTED', 'DRIVER_ARRIVED', 'IN_PROGRESS']
                for (const status of statuses) {
                    const res = await fetch(`/api/rides?status=${status}&clientId=${user.clientId}`)
                    if (res.ok) {
                        const data = await res.json()
                        const rides = data.rides || data.data?.rides // Robustesse face aux anciens formats
                        if (rides && rides.length > 0) {
                            setCurrentRide(rides[0])
                            return
                        }
                    }
                }

                // Si aucune course active n'est trouvée et qu'on en avait une, on la vide (ex: terminée/annulée)
                if (currentRide && !['COMPLETED', 'CANCELLED'].includes(currentRide.status)) {
                    setCurrentRide(null)
                }
            } catch (error) {
                logger.error("Erreur lors du chargement de la course active:", error)
            }
        }

        fetchActiveRide()
        const interval = setInterval(fetchActiveRide, 5000) // Polling toutes les 5 secondes

        return () => clearInterval(interval)
    }, [user?.clientId, currentRide?.status, currentRide])

    const handleBookRide = async () => {
        if (!dropoffAddress) {
            toast.error('Destination requise')
            return
        }

        if (!user?.clientId) {
            toast.error('Erreur d\'authentification')
            return
        }

        setBooking(true)

        try {
            const response = await fetch('/api/rides', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    clientId: user.clientId,
                    pickupLat: 14.7167,
                    pickupLng: -17.4677,
                    pickupAddress,
                    dropoffLat: 14.7267,
                    dropoffLng: -17.4777,
                    dropoffAddress,
                    type: selectedRideType,
                    paymentMethod: selectedPaymentMethod,
                    estimatedDuration: 12,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la création de la course')
            }

            toast.success('Course créée!')
            // Robustesse face au changement de format de réponse
            setCurrentRide(data.ride || data.data?.ride)
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
        } finally {
            setBooking(false)
        }
    }

    const handleCancelRide = async (rideId: string) => {
        try {
            const response = await fetch(`/api/rides/${rideId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'cancel' }),
            })

            const data = await response.json()

            if (!response.ok) throw new Error(data.error || 'Erreur d\'annulation')

            toast.success('Course annulée')
            setCurrentRide(null)
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
            setCurrentRide(null) // Safe fallback
        }
    }

    const handleShareRide = async (rideId: string) => {
        try {
            const response = await fetch(`/api/rides/${rideId}/share`, {
                method: 'POST',
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error)

            if (navigator.share) {
                await navigator.share({
                    title: 'Trajet AXEL',
                    text: `Suivez mon trajet AXEL`,
                    url: data.shareLink,
                })
            } else {
                await navigator.clipboard.writeText(data.shareLink)
                toast.success('Lien copié!')
            }
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
        }
    }

    return {
        pickupAddress, setPickupAddress,
        dropoffAddress, setDropoffAddress,
        selectedRideType, setSelectedRideType,
        selectedPaymentMethod, setSelectedPaymentMethod,
        booking, currentRide, setCurrentRide,
        handleBookRide, handleCancelRide, handleShareRide
    }
}
