import { useState } from 'react'
import { toast } from 'sonner'
import { Ride, User } from '@/types/axel'

export function useClientActions(user: User | null) {
    const [pickupAddress, setPickupAddress] = useState('Dakar Plateau')
    const [dropoffAddress, setDropoffAddress] = useState('')
    const [selectedRideType, setSelectedRideType] = useState<'VTC_AXEL' | 'TAXI_JAUNE' | 'INTERMODAL'>('VTC_AXEL')
    const [booking, setBooking] = useState(false)
    const [currentRide, setCurrentRide] = useState<Ride | null>(null)

    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('WAVE')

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
            setCurrentRide(data.ride)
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
