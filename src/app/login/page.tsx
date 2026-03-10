'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { logger } from '@/lib/logger'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Car, User, Shield, Lock, Mail, AlertCircle, CheckCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

function LoginForm() {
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
    client: { email: 'client.test@axel.sn', pass: 'Client1234' },
    driver: { email: 'driver.test@axel.sn', pass: 'Drive1234' },
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Fetch user info from API based on email
      let user: any = null
      let apiEndpoint = ''

      // Determine role and fetch correct user data
      if (email === testCredentials.admin.email && password === testCredentials.admin.pass) {
        apiEndpoint = '/api/admin/dashboard'
      } else if (email === testCredentials.client.email && password === testCredentials.client.pass) {
        apiEndpoint = '/api/clients'
      } else if (email === testCredentials.driver.email && password === testCredentials.driver.pass) {
        apiEndpoint = '/api/drivers'
      }

      // Fetch real IDs from database
      if (apiEndpoint) {
        const response = await fetch(apiEndpoint)
        if (response.ok) {
          const data = await response.json()

          if (email === testCredentials.admin.email) {
            user = { id: 'admin-1', name: 'Admin GREEN T', email, role: 'ADMIN' }
          } else if (email === testCredentials.client.email && data.clients && data.clients.length > 0) {
            const client = data.clients[0]
            user = {
              id: client.userId,
              name: client.user.name,
              email: client.user.email,
              phone: client.user.phone,
              role: 'CLIENT',
              clientId: client.id
            }
          } else if (email === testCredentials.driver.email && data.drivers && data.drivers.length > 0) {
            const driver = data.drivers[0]
            user = {
              id: driver.userId,
              name: driver.user.name,
              email: driver.user.email,
              phone: driver.user.phone,
              role: 'DRIVER',
              driverId: driver.id
            }
          }
        }
      }

      // Always attempt NextAuth sign in
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        logger.error('NextAuth Error:', result.error)
        toast.error('Erreur de session', {
          description: result.error
        })
        setLoading(false)
        return
      }

      if (result?.ok) {
        // If user object wasn't populated from test creds, we can try to infer or just proceed
        // Ideally we should fetch the user profile here if we want to set localStorage

        if (user) {
          localStorage.setItem('axel_user', JSON.stringify(user))
          localStorage.setItem('axel_token', 'demo_token_' + Date.now())

          toast.success('Connexion réussie!', {
            description: `Bienvenue ${user.name}`,
          })

          // Redirect based on role
          if (user.role === 'ADMIN') {
            router.push('/?role=admin')
          } else if (user.role === 'CLIENT') {
            router.push('/?role=client')
          } else if (user.role === 'DRIVER') {
            router.push('/?role=driver')
          }
        } else {
          // Generic user login success
          // We don't have the role handy unless we decode the JWT or fetch session
          // For now, let's assume it's a client or fetch session

          // Quick fix: Fetch session to get role
          const sessionRes = await fetch('/api/auth/session')
          if (sessionRes.ok) {
            const session = await sessionRes.json()
            if (session.user) {
              localStorage.setItem('axel_user', JSON.stringify(session.user))
              toast.success('Connexion réussie!')

              if (session.user.role === 'ADMIN') {
                router.push('/?role=admin')
              } else if (session.user.role === 'CLIENT') {
                router.push('/?role=client')
              } else if (session.user.role === 'DRIVER') {
                router.push('/?role=driver')
              } else {
                router.push('/')
              }
              setLoading(false)
              return
            }
          }
          // Fallback
          router.push('/')
        }
      }
    } catch (error: any) {
      logger.error('Login error:', error)
      // Fallback to demo data
      let user
      const isAdmin = email === testCredentials.admin.email && password === testCredentials.admin.pass
      const isClient = email === testCredentials.client.email && password === testCredentials.client.pass
      const isDriver = email === testCredentials.driver.email && password === testCredentials.driver.pass

      if (isAdmin) {
        user = { id: 'admin-1', name: 'Admin AXEL', email, role: 'ADMIN' }
      } else if (isClient) {
        user = {
          id: 'client-1',
          name: 'Client Test',
          email,
          role: 'CLIENT',
          clientId: 'cmldp1yct000170bwh106v9v6'  // ID correct selon la DB
        }
      } else if (isDriver) {
        user = {
          id: 'driver-1',
          name: 'Driver Test',
          email,
          role: 'DRIVER',
          driverId: 'cmldp1ycw000470bw6pge7f3j'  // ID correct selon la DB
        }
      }

      if (user) {
        localStorage.setItem('axel_user', JSON.stringify(user))
        localStorage.setItem('axel_token', 'demo_token_' + Date.now())

        toast.success('Connexion réussie!', {
          description: `Bienvenue ${user.name}`,
        })

        // Redirect based on role
        if (user.role === 'ADMIN') {
          router.push('/?role=admin')
        } else if (user.role === 'CLIENT') {
          router.push('/?role=client')
        } else if (user.role === 'DRIVER') {
          router.push('/?role=driver')
        }
      } else {
        toast.error('Échec de la connexion', {
          description: 'Email ou mot de passe incorrect',
        })
      }
    }

    setLoading(false)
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
                    client.test@axel.sn
                  </Button>
                  <p className="text-xs text-slate-500 mt-2 text-center">Mot de passe: Client1234</p>
                </TabsContent>

                <TabsContent value="driver">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleQuickLogin('driver')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
                    driver.test@axel.sn
                  </Button>
                  <p className="text-xs text-slate-500 mt-2 text-center">Mot de passe: Drive1234</p>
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
            Pas encore de compte ? S&apos;inscrire
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center animate-pulse">
            <Car className="h-10 w-10 text-white" />
          </div>
          <p className="text-slate-600 dark:text-slate-400">Chargement...</p>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
