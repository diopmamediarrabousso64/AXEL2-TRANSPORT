import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Car, Wallet, CheckCircle, Phone, MapPin, ArrowRight, Activity, Zap, Users, Settings, FileText, LogOut } from 'lucide-react'
import GeoMap from '@/components/geo-map'
import { Ride, DriverEarnings } from '@/types/axel'

interface DriverViewProps {
    driverOnline: boolean
    setDriverOnline: (val: boolean) => void
    boostMode: boolean
    setBoostMode: (val: boolean) => void
    pendingRides: Ride[]
    currentRide: Ride | null
    driverEarnings: DriverEarnings | null
    handleAcceptRide: (id: string) => void
    updateRideStatus: (id: string, action: 'arrived' | 'start' | 'complete') => void
    handleCallClient: (id: string) => void
    handleDeclineRide: (id: string) => void
    handleLogout: () => void
    handlePayout: () => void
}

export function DriverView({
    driverOnline, setDriverOnline,
    boostMode, setBoostMode,
    pendingRides, currentRide,
    driverEarnings,
    handleAcceptRide, updateRideStatus, handleCallClient, handleDeclineRide, handleLogout, handlePayout
}: DriverViewProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Gains du Jour</CardTitle>
                        <CardDescription>Vos revenus en temps réel</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {driverEarnings?.earnings || 0}
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-400">FCFA Nets</p>
                            </div>
                            <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                                    {driverEarnings?.totalRides || 0}
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Courses</p>
                            </div>
                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                                    {driverEarnings?.availableBalance || 0}
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Disponible</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                            <div>
                                <p className="font-medium text-amber-900 dark:text-amber-100">Solde disponible</p>
                                <p className="text-sm text-amber-700 dark:text-amber-300">Prêt pour retrait</p>
                            </div>
                            <Button className="bg-emerald-500 hover:bg-emerald-600" onClick={handlePayout}>
                                <Wallet className="mr-2 h-4 w-4" />
                                Virement Wave
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {currentRide && (currentRide.status as string) !== 'CANCELLED' && (currentRide.status as string) !== 'COMPLETED' && (
                    <Card className="border-emerald-200 dark:border-emerald-800">
                        <CardHeader className="bg-emerald-50 dark:bg-emerald-900/20">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-emerald-900 dark:text-emerald-100">Course en Cours</CardTitle>
                                    <CardDescription>{currentRide.pickupAddress} → {currentRide.dropoffAddress}</CardDescription>
                                </div>
                                <Badge className="bg-emerald-500 animate-pulse">EN COURS</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="bg-slate-200 dark:bg-slate-700 w-14 h-14 rounded-full flex items-center justify-center">
                                    <span className="font-bold text-slate-700 dark:text-slate-300">CT</span>
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold">{currentRide.client?.user?.name || 'Client Test'}</p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{currentRide.client?.user?.phone || '+221 77 ...'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-emerald-600">{(currentRide.finalPrice / 100).toFixed(0)}</p>
                                    <p className="text-xs text-slate-500">Gain estimé</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <Button className="w-full" size="lg"
                                    onClick={() => updateRideStatus(currentRide.id, 'arrived')}
                                    disabled={(currentRide.status as string) !== 'ACCEPTED'}>
                                    <CheckCircle className="mr-2 h-4 w-4" /> Arrivé
                                </Button>
                                <Button className="w-full" size="lg"
                                    onClick={() => updateRideStatus(currentRide.id, 'start')}
                                    disabled={(currentRide.status as string) !== 'DRIVER_ARRIVED'}>
                                    Démarrer
                                </Button>
                                <Button className="w-full" size="lg"
                                    onClick={() => updateRideStatus(currentRide.id, 'complete')}
                                    disabled={(currentRide.status as string) !== 'IN_PROGRESS'}>
                                    Terminer
                                </Button>
                                <Button className="w-full" size="lg" onClick={() => handleCallClient(currentRide.id)}>
                                    <Phone className="mr-2 h-4 w-4" /> Appeler
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {!currentRide && pendingRides.length > 0 && (
                    <Card>
                        <CardHeader><CardTitle>Demandes de Courses ({pendingRides.length})</CardTitle></CardHeader>
                        <CardContent>
                            <ScrollArea className="h-72">
                                <div className="space-y-3">
                                    {pendingRides.map((ride) => (
                                        <div key={ride.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                                            <div className="flex items-center justify-between mb-3">
                                                <Badge variant="outline">{ride.type}</Badge>
                                                <p className="text-lg font-bold text-emerald-600">{(ride.finalPrice / 100).toFixed(0)} FCFA</p>
                                            </div>
                                            <div className="space-y-1 mb-3">
                                                <div className="flex items-center gap-2 text-sm"><MapPin className="h-3 w-3 text-emerald-500" /><span>{ride.pickupAddress}</span></div>
                                                <div className="flex items-center gap-2 text-sm"><ArrowRight className="h-3 w-3 text-slate-400" /><span>{ride.dropoffAddress}</span></div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Button className="w-full" size="sm" onClick={() => handleAcceptRide(ride.id)}>
                                                    <CheckCircle className="h-4 w-4 mr-1" /> Accepter
                                                </Button>
                                                <Button className="w-full" size="sm" variant="outline" onClick={() => handleDeclineRide(ride.id)}>
                                                    Refuser
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                )}

                <GeoMap currentUserRole="DRIVER" showTraffic={true} />
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader><CardTitle>Statut</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${driverOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                <span className="font-medium">{driverOnline ? 'En ligne' : 'Hors ligne'}</span>
                            </div>
                            <Switch checked={driverOnline} onCheckedChange={setDriverOnline} />
                        </div>
                        <Button className="w-full" variant="outline" onClick={() => setBoostMode(!boostMode)}>
                            <Zap className="mr-2 h-4 w-4" /> Mode Boost (+20%)
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3"><CardTitle className="text-base">Paramètres</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <Button variant="outline" className="w-full justify-start" size="sm">
                            <Settings className="h-4 w-4 mr-2" /> Paramètres
                        </Button>
                        <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700" size="sm" onClick={handleLogout}>
                            <LogOut className="h-4 w-4 mr-2" /> Déconnexion
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
