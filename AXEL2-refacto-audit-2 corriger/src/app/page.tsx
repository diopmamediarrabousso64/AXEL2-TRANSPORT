'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Users, Car, Shield, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

// Hooks
import { useDashboardAuth } from '@/hooks/use-dashboard-auth'
import { useClientActions } from '@/hooks/use-client-actions'
import { useDriverActions } from '@/hooks/use-driver-actions'
import { useAdminActions } from '@/hooks/use-admin-actions'

// Components
import { DashboardHeader } from '@/components/dashboard/header'
import { ClientView } from '@/components/dashboard/client-view'
import { DriverView } from '@/components/dashboard/driver-view'
import { AdminView } from '@/components/dashboard/admin-view'

function DashboardContent() {
  const searchParams = useSearchParams()
  const roleParam = searchParams.get('role')

  const { user, loading, handleLogout } = useDashboardAuth()
  const [activeTab, setActiveTab] = useState('client')
  const [configDialogOpen, setConfigDialogOpen] = useState(false)

  const client = useClientActions(user)
  const driver = useDriverActions(user)
  const admin = useAdminActions()

  useEffect(() => {
    if (roleParam) {
      setActiveTab(roleParam)
    } else if (user?.role) {
      setActiveTab(user.role.toLowerCase())
    }
  }, [roleParam, user?.role])

  useEffect(() => {
    if (activeTab === 'driver' && user?.driverId) {
      driver.fetchPendingRides()
      driver.refreshDriverEarnings()
    }
  }, [activeTab, user?.driverId])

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
        <DashboardHeader user={user} handleLogout={handleLogout} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="client"><Users className="mr-2 h-4 w-4" /> Client</TabsTrigger>
            <TabsTrigger value="driver"><Car className="mr-2 h-4 w-4" /> Chauffeur</TabsTrigger>
            <TabsTrigger value="admin"><Shield className="mr-2 h-4 w-4" /> Admin</TabsTrigger>
          </TabsList>

          <TabsContent value="client">
            <ClientView
              {...client}
              handleCallDriver={() => toast.info('Appel chauffeur...')}
              handleViewRoute={() => window.open('https://maps.google.com', '_blank')}
            />
          </TabsContent>

          <TabsContent value="driver">
            <DriverView
              {...driver}
              handleLogout={handleLogout}
              handlePayout={() => toast.success('Virement demandé')}
              handleCallClient={() => toast.info('Appel client...')}
            />
          </TabsContent>

          <TabsContent value="admin">
            <AdminView
              {...admin}
              handleLogout={handleLogout}
              handleRefreshData={() => admin.setRefreshing(false)}
              setConfigDialogOpen={setConfigDialogOpen}
            />
          </TabsContent>
        </Tabs>

        <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Configuration Système</DialogTitle>
              <DialogDescription>Ajustez les paramètres globaux.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="commission" className="text-right">Commission (%)</Label>
                <Input id="commission" defaultValue="20" type="number" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={() => {
                  const commission = (document.getElementById('commission') as HTMLInputElement)?.value
                  admin.handleConfiguration({ commission: parseInt(commission || '20') })
                  setConfigDialogOpen(false)
                }}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

/* ✅ EXPORT PAR DÉFAUT OBLIGATOIRE */
export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Chargement...</div>}>
      <DashboardContent />
    </Suspense>
  )
}
