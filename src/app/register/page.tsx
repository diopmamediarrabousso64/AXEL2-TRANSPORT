'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Car, User, Mail, Phone, Lock, MapPin, FileText, CreditCard, ArrowLeft, Zap } from 'lucide-react'
import { toast } from 'sonner'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'client' | 'driver'>('client')

  // Client form fields
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientPassword, setClientPassword] = useState('')
  const [clientConfirmPassword, setClientConfirmPassword] = useState('')

  // Driver form fields
  const [driverName, setDriverName] = useState('')
  const [driverEmail, setDriverEmail] = useState('')
  const [driverPhone, setDriverPhone] = useState('')
  const [driverPassword, setDriverPassword] = useState('')
  const [driverConfirmPassword, setDriverConfirmPassword] = useState('')
  const [vehicleType, setVehicleType] = useState<'VTC' | 'TAXI'>('VTC')
  const [vehiclePlate, setVehiclePlate] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')

  const handleClientRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Validation
    if (!clientName || !clientEmail || !clientPhone || !clientPassword || !clientConfirmPassword) {
      toast.error('Tous les champs sont obligatoires')
      setLoading(false)
      return
    }

    if (clientPassword !== clientConfirmPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      setLoading(false)
      return
    }

    if (clientPassword.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères')
      setLoading(false)
      return
    }

    // Call registration API
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: clientEmail,
          password: clientPassword,
          name: clientName,
          phone: clientPhone,
          role: 'CLIENT',
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Inscription réussie !', {
          description: `${data.user.name}, vous pouvez maintenant vous connecter`,
        })

        // Redirect to login page
        router.push(`/login?email=${encodeURIComponent(data.user.email)}&registered=true`)
      } else {
        toast.error(data.error || 'Erreur lors de l\'inscription')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'inscription')
    }

    setLoading(false)
  }

  const handleDriverRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Validation
    if (!driverName || !driverEmail || !driverPhone || !driverPassword || !driverConfirmPassword ||
        !vehiclePlate || !vehicleModel) {
      toast.error('Tous les champs sont obligatoires')
      setLoading(false)
      return
    }

    if (driverPassword !== driverConfirmPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      setLoading(false)
      return
    }

    if (driverPassword.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères')
      setLoading(false)
      return
    }

    // Call registration API
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: driverEmail,
          password: driverPassword,
          name: driverName,
          phone: driverPhone,
          role: 'DRIVER',
          vehicleType,
          vehiclePlate,
          vehicleModel,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Inscription réussie !', {
          description: `${data.user.name}, vous pouvez maintenant vous connecter`,
        })

        // Redirect to login page
        router.push(`/login?email=${encodeURIComponent(data.user.email)}&registered=true`)
      } else {
        toast.error(data.error || 'Erreur lors de l\'inscription')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'inscription')
    }

    setLoading(false)
  }

  // Quick test fill functions
  const fillClientTestData = () => {
    const timestamp = Date.now()
    setClientName('Marie Ndiaye')
    setClientEmail(`client.test.${timestamp}@example.com`)
    setClientPhone('+221 77 123 45 67')
    setClientPassword('password123')
    setClientConfirmPassword('password123')
    toast.success('Formulaire client rempli avec données de test')
  }

  const fillDriverTestData = () => {
    const timestamp = Date.now()
    setDriverName('Aliou Sow')
    setDriverEmail(`driver.test.${timestamp}@example.com`)
    setDriverPhone('+221 77 987 65 43')
    setDriverPassword('password123')
    setDriverConfirmPassword('password123')
    setVehicleType('VTC')
    setVehiclePlate(`DK ${timestamp}`)
    setVehicleModel('Toyota Corolla 2024')
    toast.success('Formulaire chauffeur rempli avec données de test')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/login')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <div className="text-center">
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <Car className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Inscription</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Rejoignez AXEL</p>
          </div>
        </div>

        {/* Role Tabs */}
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="w-full mb-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="client" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Client
            </TabsTrigger>
            <TabsTrigger value="driver" className="flex items-center gap-2">
              <Car className="h-4 w-4" />
              Chauffeur
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Client Registration Form */}
        {activeTab === 'client' && (
          <Card className="shadow-xl border-0">
            <CardHeader>
              <CardTitle>Créer un compte Client</CardTitle>
              <CardDescription>Remplissez le formulaire pour vous inscrire en tant que client</CardDescription>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillClientTestData}
                className="w-full mt-2 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300"
              >
                <Zap className="h-4 w-4 mr-2" />
                Remplir avec des données de test
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleClientRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName">Nom complet</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="clientName"
                      placeholder="Votre nom"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientEmail">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="clientEmail"
                      type="email"
                      placeholder="votre@email.com"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientPhone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="clientPhone"
                      type="tel"
                      placeholder="+221 77 123 45 67"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientPassword">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="clientPassword"
                      type="password"
                      placeholder="•••••••"
                      value={clientPassword}
                      onChange={(e) => setClientPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientConfirmPassword">Confirmer le mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="clientConfirmPassword"
                      type="password"
                      placeholder="•••••••"
                      value={clientConfirmPassword}
                      onChange={(e) => setClientConfirmPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? 'Inscription...' : "S'inscrire"}
                </Button>

                <div className="text-center text-sm text-slate-600 dark:text-slate-400">
                  En vous inscrivant, vous acceptez nos{' '}
                  <span className="text-emerald-600 font-medium">Conditions d'utilisation</span>
                  {' '}et{' '}
                  <span className="text-emerald-600 font-medium">Politique de confidentialité</span>
                </div>

                <div className="text-center mt-4">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => router.push('/login')}
                    className="text-emerald-600"
                  >
                    Déjà un compte ? Se connecter
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Driver Registration Form */}
        {activeTab === 'driver' && (
          <Card className="shadow-xl border-0">
            <CardHeader>
              <CardTitle>Créer un compte Chauffeur</CardTitle>
              <CardDescription>Remplissez le formulaire pour rejoindre notre équipe de chauffeurs</CardDescription>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDriverTestData}
                className="w-full mt-2 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300"
              >
                <Zap className="h-4 w-4 mr-2" />
                Remplir avec des données de test
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDriverRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="driverName">Nom complet</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="driverName"
                      placeholder="Votre nom"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="driverEmail">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="driverEmail"
                      type="email"
                      placeholder="votre@email.com"
                      value={driverEmail}
                      onChange={(e) => setDriverEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="driverPhone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="driverPhone"
                      type="tel"
                      placeholder="+221 77 123 45 67"
                      value={driverPhone}
                      onChange={(e) => setDriverPhone(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="driverPassword">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="driverPassword"
                      type="password"
                      placeholder="•••••••"
                      value={driverPassword}
                      onChange={(e) => setDriverPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="driverConfirmPassword">Confirmer le mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="driverConfirmPassword"
                      type="password"
                      placeholder="•••••••"
                      value={driverConfirmPassword}
                      onChange={(e) => setDriverConfirmPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Vehicle Type Selection */}
                <div className="space-y-2">
                  <Label>Type de véhicule</Label>
                  <Tabs value={vehicleType} onValueChange={(v: any) => setVehicleType(v)} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="VTC" className="flex items-center gap-2">
                        <Car className="h-4 w-4" />
                        VTC
                      </TabsTrigger>
                      <TabsTrigger value="TAXI" className="flex items-center gap-2">
                        <Car className="h-4 w-4" />
                        Taxi
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehiclePlate">Plaque d'immatriculation</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="vehiclePlate"
                      placeholder="DK 1234 AB"
                      value={vehiclePlate}
                      onChange={(e) => setVehiclePlate(e.target.value)}
                      className="pl-10 uppercase"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicleModel">Modèle du véhicule</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="vehicleModel"
                      placeholder="Ex: Toyota Corolla"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? 'Inscription...' : "S'inscrire"}
                </Button>

                <div className="text-center text-sm text-slate-600 dark:text-slate-400">
                  En vous inscrivant, vous acceptez nos{' '}
                  <span className="text-emerald-600 font-medium">Conditions d'utilisation</span>
                  {' '}et{' '}
                  <span className="text-emerald-600 font-medium">Politique de confidentialité</span>
                </div>

                <div className="text-center mt-4">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => router.push('/login')}
                    className="text-emerald-600"
                  >
                    Déjà un compte ? Se connecter
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
          © 2026 GREEN T SARL - Tous droits réservés
        </p>
      </div>
    </div>
  )
}
