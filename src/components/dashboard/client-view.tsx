import { Fragment } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { MapPin, Car, Phone, CreditCard, Star, CloudRain, Navigation, ArrowRight, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import GeoMap from '@/components/geo-map'
import { Ride } from '@/types/axel'

interface ClientViewProps {
    pickupAddress: string
    setPickupAddress: (val: string) => void
    dropoffAddress: string
    setDropoffAddress: (val: string) => void
    selectedRideType: 'VTC_AXEL' | 'TAXI_JAUNE' | 'INTERMODAL'
    setSelectedRideType: (val: 'VTC_AXEL' | 'TAXI_JAUNE' | 'INTERMODAL') => void
    selectedPaymentMethod: string
    setSelectedPaymentMethod: (val: string) => void
    booking: boolean
    currentRide: Ride | null
    handleBookRide: () => void
    handleCancelRide: (id: string) => void
    handleShareRide: (id: string) => void
    handleCallDriver: (id: string) => void
    handleViewRoute: (id: string) => void
}

export function ClientView({
    pickupAddress, setPickupAddress,
    dropoffAddress, setDropoffAddress,
    selectedRideType, setSelectedRideType,
    selectedPaymentMethod, setSelectedPaymentMethod,
    booking, currentRide,
    handleBookRide, handleCancelRide, handleShareRide, handleCallDriver, handleViewRoute
}: ClientViewProps) {

    const paymentMethods = [
        { id: 'WAVE', name: 'Wave', icon: '🌊', color: '#00A6E6' },
        { id: 'ORANGE_MONEY', name: 'Orange Money', icon: '🟠', color: '#FF7900' },
        { id: 'VISA', name: 'Visa', icon: '💳', color: '#1A1F71' },
        { id: 'MASTERCARD', name: 'Mastercard', icon: '💳', color: '#EB001B' },
        { id: 'CASH', name: 'Espèces', icon: '💵', color: '#22C55E' },
    ]
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                {!currentRide || (currentRide.status as string) === 'CANCELLED' || (currentRide.status as string) === 'COMPLETED' ? (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Réserver une Course</CardTitle>
                                    <CardDescription>Choisissez votre destination</CardDescription>
                                </div>
                                <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg">
                                    <CloudRain className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                    <span className="text-sm font-medium text-amber-700 dark:text-amber-300">Météo-Confort</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        placeholder="Point de départ"
                                        className="pl-10"
                                        value={pickupAddress}
                                        onChange={(e) => setPickupAddress(e.target.value)}
                                    />
                                </div>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-emerald-500" />
                                    <Input
                                        placeholder="Destination"
                                        className="pl-10 border-emerald-200"
                                        value={dropoffAddress}
                                        onChange={(e) => setDropoffAddress(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    variant={selectedRideType === 'VTC_AXEL' ? 'default' : 'outline'}
                                    className="flex-1 gap-2"
                                    size="lg"
                                    onClick={() => setSelectedRideType('VTC_AXEL')}
                                >
                                    <Car className="h-4 w-4" />
                                    VTC AXEL
                                </Button>
                                <Button
                                    variant={selectedRideType === 'TAXI_JAUNE' ? 'default' : 'outline'}
                                    className="flex-1 gap-2"
                                    size="lg"
                                    onClick={() => setSelectedRideType('TAXI_JAUNE')}
                                >
                                    <Car className="h-4 w-4 text-yellow-500" />
                                    Taxi Jaune
                                </Button>
                                <Button
                                    variant={selectedRideType === 'INTERMODAL' ? 'default' : 'outline'}
                                    className="flex-1 gap-2"
                                    size="lg"
                                    onClick={() => setSelectedRideType('INTERMODAL')}
                                >
                                    <Car className="h-4 w-4" /> {/* Fallback for Train logic if needed */}
                                    Intermodal
                                </Button>
                            </div>

                            <Button className="w-full" size="lg" onClick={handleBookRide} disabled={booking}>
                                {booking ? (
                                    <Fragment>
                                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                        <span>Recherche...</span>
                                    </Fragment>
                                ) : (
                                    <Fragment>
                                        <Navigation className="mr-2 h-4 w-4" />
                                        <span>Réserver un chauffeur</span>
                                    </Fragment>
                                )}
                            </Button>

                            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 grid grid-cols-3 gap-4">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-slate-900 dark:text-white">12 min</p>
                                    <p className="text-xs text-slate-600 dark:text-slate-400">Arrivée</p>
                                </div>
                                <div className="text-center border-x border-slate-200 dark:border-slate-700">
                                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">300 FCFA</p>
                                    <p className="text-xs text-slate-600 dark:text-slate-400">Prix estimé</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-slate-900 dark:text-white">5 km</p>
                                    <p className="text-xs text-slate-600 dark:text-slate-400">Distance</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-emerald-200 dark:border-emerald-800">
                        <CardHeader className="bg-emerald-50 dark:bg-emerald-900/20">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-emerald-900 dark:text-emerald-100">Course en Cours</CardTitle>
                                    <CardDescription>{currentRide.pickupAddress} → {currentRide.dropoffAddress}</CardDescription>
                                </div>
                                <Badge className={
                                    currentRide.status === 'REQUESTED' ? 'bg-amber-500' :
                                        currentRide.status === 'ACCEPTED' ? 'bg-blue-500' :
                                            'bg-emerald-500'
                                }>
                                    {currentRide.status === 'REQUESTED' ? 'RECHERCHE...' :
                                        currentRide.status === 'ACCEPTED' ? 'CHAUFFEUR EN ROUTE' :
                                            currentRide.status === 'IN_PROGRESS' ? 'EN COURSE' :
                                                currentRide.status}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="font-medium">Chauffeur AXEL</p>
                                    <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                        <span>4.8 (150 courses)</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleCallDriver(currentRide.id)}
                                        disabled={!currentRide.driverId}
                                    >
                                        <Phone className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleViewRoute(currentRide.id)}
                                    >
                                        <Navigation className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-slate-600 dark:text-slate-400">Arrivée estimée</span>
                                    <span className="font-semibold">8 min</span>
                                </div>
                                <Progress value={60} className="h-2" />
                            </div>

                            <div className="flex gap-2">
                                <Button className="flex-1" variant="outline" onClick={() => handleCancelRide(currentRide.id)}>
                                    Annuler
                                </Button>
                                <Button className="flex-1" onClick={() => handleShareRide(currentRide.id)}>
                                    Partager le trajet
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <GeoMap
                    currentUserRole="CLIENT"
                    showTraffic={true}
                    onDriverClick={(driver: any) => {
                        toast.info(`Chauffeur: ${driver.name}`)
                    }}
                />

                <Card>
                    <CardHeader>
                        <CardTitle>Moyens de Paiement</CardTitle>
                        <CardDescription>Sélectionnez votre mode de paiement préféré</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 gap-2">
                            {paymentMethods.map((method) => (
                                <div
                                    key={method.id}
                                    onClick={() => setSelectedPaymentMethod(method.id)}
                                    className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${selectedPaymentMethod === method.id
                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 shadow-sm'
                                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="text-xl">{method.icon}</div>
                                        <div>
                                            <p className="font-medium text-sm">{method.name}</p>
                                        </div>
                                    </div>
                                    {selectedPaymentMethod === method.id && (
                                        <Badge className="bg-emerald-500">Sélectionné</Badge>
                                    )}
                                </div>
                            ))}
                        </div>
                        <Button variant="outline" className="w-full mt-2" size="sm">+ Ajouter une carte</Button>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader><CardTitle>Historique</CardTitle></CardHeader>
                    <CardContent>
                        <ScrollArea className="h-64">
                            <div className="space-y-3">
                                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-xs text-slate-600 dark:text-slate-400">Hier</p>
                                        <p className="font-semibold text-sm">200 FCFA</p>
                                    </div>
                                    <div className="flex items-center gap-1 text-sm"><MapPin className="h-3 w-3 text-slate-400" /><span>Sacré-Cœur</span></div>
                                    <div className="flex items-center gap-1 text-sm"><ArrowRight className="h-3 w-3 text-slate-400" /><span>Mermoz</span></div>
                                </div>
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
