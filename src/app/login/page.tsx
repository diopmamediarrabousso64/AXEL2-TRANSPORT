'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Car, User, Shield, Lock, Mail, AlertCircle, CheckCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('client')
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState(false)

  // Check for registration success and pre-fill email
  useEffect(() => {
    const registered = searchParams.get('registered')
    const emailParam = searchParams.get('email')

    if (registered === 'true') {
      setShowRegistrationSuccess(true)
      // Auto-hide success message after 5 seconds
      setTimeout(() => setShowRegistrationSuccess(false), 5000)
    }

    if (emailParam) {
      setEmail(emailParam)
    }
  }, [searchParams])

  const testCredentials = {
    admin: { email: 'boss@greent.sn', pass: 'GreenT_Axel_2026' },
    client: { email: 'client.test.1@axel.sn', pass: 'test123' },
    driver: { email: 'driver.vtc.1@axel.sn', pass: 'test123' },
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Simulate login check
    setTimeout(() => {
      // Check against test credentials
      const isAdmin = email === testCredentials.admin.email && password === testCredentials.admin.pass
      const isClient = email === testCredentials.client.email && password === testCredentials.client.pass
      const isDriver = email === testCredentials.driver.email && password === testCredentials.driver.pass

      if (isAdmin || isClient || isDriver) {
        let user
        if (isAdmin) {
          user = { id: 'admin-1', name: 'Admin GREEN T', email, role: 'ADMIN' }
        } else if (isClient) {
          user = { id: 'client-1', name: 'Client Test', email, role: 'CLIENT', client: { id: 'c-1' } }
        } else {
          user = { id: 'driver-1', name: 'Driver Test', email, role: 'DRIVER', driver: { id: 'd-1' } }
        }

        localStorage.setItem('axel_user', JSON.stringify(user))
        localStorage.setItem('axel_token', 'demo_token_' + Date.now())

        toast.success('Connexion réussie!', {
          description: `Bienvenue ${user.name}`,
        })

        // Redirect based on role
        if (isAdmin) {
          router.push('/?role=admin')
        } else if (isClient) {
          router.push('/?role=client')
        } else {
          router.push('/?role=driver')
        }
      } else {
        toast.error('Échec de la connexion', {
          description: 'Email ou mot de passe incorrect',
        })
      }
      setLoading(false)
    }, 1000)
  }

  const handleQuickLogin = (role: string) => {
    const creds = testCredentials[role as keyof typeof testCredentials]
    setEmail(creds.email)
    setPassword(creds.pass)
    setActiveTab(role)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Car className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">AXEL</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">GREEN T SARL - Mobilité Intermodale</p>
        </div>

        {/* Login Card */}
        <Card className="shadow-xl border-0">
          {/* Registration Success Message */}
          {showRegistrationSuccess && (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-200 dark:border-emerald-800 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-emerald-900 dark:text-emerald-100">Inscription réussie !</p>
                  <p className="text-emerald-700 dark:text-emerald-300 mt-1">
                    Vous pouvez maintenant vous connecter avec votre compte.
                  </p>
                </div>
              </div>
            </div>
          )}

          <CardHeader>
            <CardTitle>Connexion</CardTitle>
            <CardDescription>Accédez à votre espace AXEL</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="•••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </form>

            {/* Quick Login Test Accounts */}
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 text-center">
                Comptes de test (clic pour auto-compléter)
              </p>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="client" className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Client
                  </TabsTrigger>
                  <TabsTrigger value="driver" className="flex items-center gap-1">
                    <Car className="h-4 w-4" />
                    Chauffeur
                  </TabsTrigger>
                  <TabsTrigger value="admin" className="flex items-center gap-1">
                    <Shield className="h-4 w-4" />
                    Admin
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="client">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleQuickLogin('client')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
                    client.test.1@axel.sn
                  </Button>
                  <p className="text-xs text-slate-500 mt-2 text-center">Mot de passe: test123</p>
                </TabsContent>

                <TabsContent value="driver">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleQuickLogin('driver')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
                    driver.vtc.1@axel.sn
                  </Button>
                  <p className="text-xs text-slate-500 mt-2 text-center">Mot de passe: test123</p>
                </TabsContent>

                <TabsContent value="admin">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleQuickLogin('admin')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
                    boss@greent.sn
                  </Button>
                  <p className="text-xs text-slate-500 mt-2 text-center">Mot de passe: GreenT_Axel_2026</p>
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
        </Card>

        {/* Info Alert */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900 dark:text-blue-100">Mode Démo</p>
              <p className="text-blue-700 dark:text-blue-300 mt-1">
                Utilisez les comptes de test ci-dessus pour explorer toutes les fonctionnalités.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
          © 2026 GREEN T SARL - Tous droits réservés
        </p>

        {/* Registration Link */}
        <div className="text-center mt-4">
          <Button
            variant="ghost"
            type="button"
            onClick={() => router.push('/register')}
            className="text-emerald-600 hover:text-emerald-700"
          >
            Pas encore de compte ? S'inscrire
          </Button>
        </div>
      </div>
    </div>
  )
}
