'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  MapPin, Car, Phone, CreditCard, Clock, Star, DollarSign, Bell, AlertTriangle,
  CheckCircle, Zap, Navigation, Users, TrendingUp, Shield, CloudRain, Sun,
  Train, Bus, Wallet, ArrowRight, Activity, BarChart3, FileText, Settings,
  LogOut, RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import GeoMap from '@/components/geo-map'

export default function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const roleParam = searchParams.get('role')
  
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(roleParam === 'admin' ? 'admin' : roleParam === 'driver' ? 'driver' : 'client')
  
  // Client state
  const [pickupAddress, setPickupAddress] = useState('Dakar Plateau')
  const [dropoffAddress, setDropoffAddress] = useState('')
  const [selectedRideType, setSelectedRideType] = useState<'VTC_AXEL' | 'TAXI_JAUNE' | 'INTERMODAL'>('VTC_AXEL')
  const [booking, setBooking] = useState(false)
  
  // Driver state
  const [driverOnline, setDriverOnline] = useState(true)
  const [boostMode, setBoostMode] = useState(false)
  const [pendingRides, setPendingRides] = useState<any[]>([])
  const [currentRide, setCurrentRide] = useState<any>(null)
  const [driverEarnings, setDriverEarnings] = useState<any>(null)
  
  // Admin state
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    checkAuth()
    if (roleParam) {
      setActiveTab(roleParam)
    }
  }, [roleParam])

  const checkAuth = () => {
    const userData = localStorage.getItem('axel_user')
    if (!userData) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userData))
    setLoading(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('axel_user')
    localStorage.removeItem('axel_token')
    toast.success('Déconnexion réussie')
    router.push('/login')
  }

  const handleBookRide = () => {
    if (!dropoffAddress) {
      toast.error('Destination requise', {
        description: 'Veuillez entrer votre destination',
      })
      return
    }
    
    setBooking(true)
    setTimeout(() => {
      toast.success('Course créée!', {
        description: 'Recherche d\'un chauffeur en cours...',
      })
      setCurrentRide({
        id: 'ride-1',
        pickupAddress,
        dropoffAddress,
        status: 'IN_PROGRESS',
        finalPrice: 30000,
      })
      setBooking(false)
    }, 1500)
  }

  const handleAcceptRide = (rideId: string) => {
    toast.success('Course acceptée!', {
      description: 'Rendez-vous au point de départ',
    })
    setPendingRides(prev => prev.filter(r => r.id !== rideId))
    setCurrentRide({
      id: rideId,
      pickupAddress: 'Dakar Plateau',
      dropoffAddress: 'Sacré-Cœur',
      status: 'IN_PROGRESS',
      finalPrice: 30000,
    })
  }

  const handlePayout = () => {
    if (!driverEarnings?.available || driverEarnings.available < 500) {
      toast.error('Solde insuffisant')
      return
    }
    toast.success('Demande envoyée!', {
      description: 'Virement Wave en cours',
    })
  }

  const handleRefreshData = () => {
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 1000)
    toast.success('Données mises à jour')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-emerald-500 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-3 rounded-xl">
                <Car className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">AXEL</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {user?.name} ({user?.role})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                <Activity className="h-3 w-3 mr-1" />
                LIVE
              </Badge>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </header>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="client" className="text-base">
              <Users className="mr-2 h-4 w-4" />
              Client
            </TabsTrigger>
            <TabsTrigger value="driver" className="text-base">
              <Car className="mr-2 h-4 w-4" />
              Chauffeur
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-base">
              <Shield className="mr-2 h-4 w-4" />
              Admin
            </TabsTrigger>
          </TabsList>

          {/* Client Interface */}
          <TabsContent value="client">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Booking Card */}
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
                        <Train className="h-4 w-4" />
                        Intermodal
                      </Button>
                    </div>

                    <Button className="w-full" size="lg" onClick={handleBookRide} disabled={booking}>
                      {booking ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Navigation className="mr-2 h-4 w-4" />}
                      {booking ? 'Recherche...' : 'Réserver un chauffeur'}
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

                {/* Active Ride */}
                {currentRide && (
                  <Card className="border-emerald-200 dark:border-emerald-800">
                    <CardHeader className="bg-emerald-50 dark:bg-emerald-900/20">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-emerald-900 dark:text-emerald-100">Course en Cours</CardTitle>
                          <CardDescription>{currentRide.pickupAddress} → {currentRide.dropoffAddress}</CardDescription>
                        </div>
                        <Badge className="bg-emerald-500">EN COURS</Badge>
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
                          <Button variant="outline" size="icon" onClick={() => toast.info('Appel en cours')}>
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="icon" onClick={() => toast.info('Navigation ouverte')}>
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
                        <Button className="flex-1" variant="outline" onClick={() => toast.info('Annulation confirmée')}>
                          Annuler
                        </Button>
                        <Button className="flex-1" onClick={() => toast.info('Trajet partagé')}>
                          Partager le trajet
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Interactive Geo Map */}
                <GeoMap
                  currentUserRole="CLIENT"
                  showTraffic={true}
                  onDriverClick={(driver) => {
                    toast.info(`Chauffeur: ${driver.name}`, {
                      description: `Note: 4.8 - ${driver.status === 'ONLINE' ? 'Disponible' : 'En course'}`,
                    })
                  }}
                />

                {/* Payment Methods */}
                <Card>
                  <CardHeader>
                    <CardTitle>Moyens de Paiement</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      <div className="flex items-center gap-2">
                        <div className="bg-emerald-500 text-white p-1.5 rounded">
                          <Phone className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Wave</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">+221 77 111 11 11</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-white">Par défaut</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="bg-orange-500 text-white p-1.5 rounded">
                          <Phone className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Orange Money</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">+221 77 111 11 11</p>
                        </div>
                      </div>
                      <Switch onClick={() => toast.info('Orange Money activé')} />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="bg-orange-600 text-white p-1.5 rounded">
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Mastercard</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">**** **** **** 4242</p>
                        </div>
                      </div>
                      <Switch onClick={() => toast.info('Mastercard activée')} />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-600 text-white p-1.5 rounded">
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Visa</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">**** **** **** 1234</p>
                        </div>
                      </div>
                      <Switch onClick={() => toast.info('Visa activée')} />
                    </div>

                    <Button variant="outline" className="w-full" size="sm" onClick={() => toast.info('Formulaire d\'ajout ouvert')}>
                      + Ajouter un moyen de paiement
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Ride History */}
                <Card>
                  <CardHeader>
                    <CardTitle>Historique des Courses</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {[
                          { date: 'Aujourd\'hui', from: 'Dakar Plateau', to: 'Sacré-Cœur', price: 300, status: 'En cours' },
                          { date: 'Hier', from: 'Sacré-Cœur', to: 'Mermoz', price: 200, status: 'Terminé' },
                        ].map((ride, i) => (
                          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs text-slate-600 dark:text-slate-400">{ride.date}</p>
                              <p className="font-semibold text-sm">{ride.price} FCFA</p>
                            </div>
                            <div className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3 text-slate-400" />
                              <span className="text-slate-700 dark:text-slate-300">{ride.from}</span>
                            </div>
                            <div className="flex items-center gap-1 text-sm">
                              <ArrowRight className="h-3 w-3 text-slate-400" />
                              <span className="text-slate-700 dark:text-slate-300">{ride.to}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* Notifications */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Notifications</CardTitle>
                      <Bell className="h-4 w-4 text-slate-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-48">
                      <div className="space-y-2">
                        {[
                          { title: 'Offre spéciale !', message: 'Profitez de 20% de réduction' },
                          { title: 'Course terminée', message: 'Votre course est terminée' },
                        ].map((notif, i) => (
                          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm cursor-pointer"
                            onClick={() => toast.info(notif.title, { description: notif.message })}>
                            <p className="font-medium text-slate-900 dark:text-white mb-1">{notif.title}</p>
                            <p className="text-slate-600 dark:text-slate-400 text-xs">{notif.message}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Driver Interface */}
          <TabsContent value="driver">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Earnings Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Gains du Jour</CardTitle>
                    <CardDescription>Vos revenus en temps réel</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                        <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">2 500</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">FCFA Nets</p>
                      </div>
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">3</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Courses</p>
                      </div>
                      <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">1 500</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Disponible</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg mb-4">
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

                {/* Current Ride */}
                {currentRide && (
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
                          <p className="font-semibold">Client Test</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">+221 77 111 11 11</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-emerald-600">300 FCFA</p>
                          <p className="text-xs text-slate-500">Gain estimé</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Button className="w-full" size="lg" onClick={() => toast.success('Arrivé notifié')}>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Arrivé
                        </Button>
                        <Button className="w-full" size="lg" onClick={() => toast.success('Démarré')}>
                          Démarrer
                        </Button>
                        <Button className="w-full" size="lg" onClick={() => toast.success('Terminé')}>
                          Terminer
                        </Button>
                        <Button className="w-full" size="lg" onClick={() => toast.info('Appel en cours')}>
                          <Phone className="mr-2 h-4 w-4" />
                          Appeler
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Ride Requests */}
                {!currentRide && pendingRides.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Demandes de Courses</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-72">
                        <div className="space-y-3">
                          {[
                            { from: 'Dakar Plateau', to: 'Sacré-Cœur', price: 300, type: 'VTC' },
                            { from: 'Mermoz', to: 'Almadies', price: 400, type: 'VTC' },
                          ].map((ride, i) => (
                            <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                              <div className="flex items-center justify-between mb-3">
                                <Badge variant="outline">{ride.type}</Badge>
                                <p className="text-lg font-bold text-emerald-600">{ride.price} FCFA</p>
                              </div>
                              <div className="space-y-1 mb-3">
                                <div className="flex items-center gap-2 text-sm">
                                  <MapPin className="h-3 w-3 text-emerald-500" />
                                  <span>{ride.from}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <ArrowRight className="h-3 w-3 text-slate-400" />
                                  <span>{ride.to}</span>
                                </div>
                              </div>
                              <Button className="w-full" size="sm" onClick={() => handleAcceptRide(`ride-${i}`)}>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Accepter
                              </Button>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}

                {/* Interactive Geo Map */}
                <GeoMap
                  currentUserRole="DRIVER"
                  showTraffic={true}
                  onDriverClick={(driver) => {
                    toast.info(`Position: ${driver.name}`, {
                      description: `${driver.lat.toFixed(4)}, ${driver.lng.toFixed(4)}`,
                    })
                  }}
                />
              </div>

              {/* Driver Sidebar */}
              <div className="space-y-6">
                {/* Online Status */}
                <Card>
                  <CardHeader>
                    <CardTitle>Statut</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${driverOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <span className="font-medium">{driverOnline ? 'En ligne' : 'Hors ligne'}</span>
                      </div>
                      <Switch checked={driverOnline} onCheckedChange={setDriverOnline} />
                    </div>
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Demande actuelle</p>
                      <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">Élevée</p>
                    </div>
                    <Button className="w-full" variant="outline" onClick={() => setBoostMode(!boostMode)}>
                      <Zap className="mr-2 h-4 w-4" />
                      Mode Boost (+20%)
                    </Button>
                  </CardContent>
                </Card>

                {/* Heatmap */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Zones de Demande</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {[
                        { zone: 'Almadies', level: 'Critique', color: 'bg-red-500' },
                        { zone: 'Colobane', level: 'Élevée', color: 'bg-orange-500' },
                        { zone: 'Plateau', level: 'Moyenne', color: 'bg-yellow-500' },
                      ].map((z, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                          <span className="text-sm">{z.zone}</span>
                          <div className={`w-3 h-3 rounded-full ${z.color}`} />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Settings */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Paramètres</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.info('Paramètres ouverts')}>
                      <Settings className="h-4 w-4 mr-2" />
                      Paramètres du compte
                    </Button>
                    <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.info('Documents ouverts')}>
                      <FileText className="h-4 w-4 mr-2" />
                      Mes documents
                    </Button>
                    <Separator />
                    <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700" size="sm" onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Déconnexion
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Admin Interface */}
          <TabsContent value="admin">
            <div className="space-y-6">
              {/* Header Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Trésorerie</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold">2.8M FCFA</p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400">+12.5% ce mois</p>
                      </div>
                      <DollarSign className="h-8 w-8 text-emerald-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Courses du Jour</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold">156</p>
                        <p className="text-xs text-slate-500">12 en cours</p>
                      </div>
                      <Car className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Chauffeurs Actifs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold">18</p>
                        <p className="text-xs text-slate-500">sur 25 total</p>
                      </div>
                      <Users className="h-8 w-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Santé Système</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-emerald-600">95%</p>
                        <p className="text-xs text-slate-500">GLM-Audit OK</p>
                      </div>
                      <Activity className="h-8 w-8 text-emerald-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-end gap-2 mb-4">
                <Button variant="outline" onClick={handleRefreshData} disabled={refreshing}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  Actualiser
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Drivers Management */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>Gestion des Chauffeurs</CardTitle>
                          <CardDescription>Liste et statut des chauffeurs</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-96">
                        <div className="space-y-2">
                          {[
                            { name: 'Driver Test', plate: 'DK 1234 AB', status: 'En ligne', rides: 3, earnings: 2500 },
                            { name: 'Ibrahima Ndiaye', plate: 'DK 5678 CD', status: 'En ligne', rides: 5, earnings: 4200 },
                            { name: 'Mame Diarra', plate: 'DK 9012 EF', status: 'En ligne', rides: 4, earnings: 3600 },
                          ].map((driver, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${driver.status === 'En ligne' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                                <div>
                                  <p className="font-medium">{driver.name}</p>
                                  <p className="text-xs text-slate-600 dark:text-slate-400">{driver.plate}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">{driver.earnings} FCFA</p>
                                <p className="text-xs text-slate-500">{driver.rides} courses</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                  {/* GLM Audit Console */}
                  <Card className="border-purple-200 dark:border-purple-800">
                    <CardHeader className="bg-purple-50 dark:bg-purple-900/20">
                      <CardTitle className="text-base text-purple-900 dark:text-purple-100">GLM-Audit Console</CardTitle>
                      <CardDescription>Supervision système</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Score Global</span>
                          <span className="text-lg font-bold text-emerald-600">95%</span>
                        </div>
                        <Progress value={95} className="h-2" />
                      </div>

                      <div className="space-y-2">
                        {[
                          { name: 'API Health', score: 98 },
                          { name: 'Database', score: 100 },
                          { name: 'Mobile', score: 92 },
                          { name: 'Security', score: 95 },
                        ].map((health, i) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span className="text-slate-600 dark:text-slate-400">{health.name}</span>
                            <span className="font-medium text-emerald-600">{health.score}%</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* AI Agents Status */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Agents IA Actifs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {[
                          { name: 'SkyWatch', status: 'Actif' },
                          { name: 'PayMaster', status: 'Actif' },
                          { name: 'Dynamic Pricer', status: 'Actif' },
                        ].map((agent, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded text-sm">
                            <span>{agent.name}</span>
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                              {agent.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quick Actions */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Actions Rapides</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.info('Rapport généré')}>
                        <FileText className="h-4 w-4 mr-2" />
                        Générer rapport
                      </Button>
                      <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.info('Audit complet lancé')}>
                        <Shield className="h-4 w-4 mr-2" />
                        Audit complet
                      </Button>
                      <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.info('Paramètres ouverts')}>
                        <Settings className="h-4 w-4 mr-2" />
                        Configuration
                      </Button>
                      <Separator />
                      <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700" size="sm" onClick={handleLogout}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Déconnexion
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
            <p>© 2026 GREEN T SARL - AXEL Mobilité Intermodale</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                Système opérationnel
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
