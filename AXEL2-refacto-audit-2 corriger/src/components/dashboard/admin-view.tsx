import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { DollarSign, Car, Users, Activity, RefreshCw, FileText, Shield, Settings, LogOut } from 'lucide-react'
import { AdminReport, AuditLog } from '@/types/axel'

interface AdminViewProps {
    adminReport: AdminReport | null
    auditLogs: AuditLog[] | null
    refreshing: boolean
    handleRefreshData: () => void
    handleGenerateReport: () => void
    handleFullAudit: () => void
    handleLogout: () => void
    setConfigDialogOpen: (val: boolean) => void
}

export function AdminView({
    adminReport, auditLogs, refreshing,
    handleRefreshData, handleGenerateReport, handleFullAudit, handleLogout, setConfigDialogOpen
}: AdminViewProps) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Trésorerie</CardTitle></CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div><p className="text-2xl font-bold">2.8M FCFA</p><p className="text-xs text-emerald-600">+12.5% ce mois</p></div>
                            <DollarSign className="h-8 w-8 text-emerald-500" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Courses</CardTitle></CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div><p className="text-2xl font-bold">{adminReport?.summary.totalRides || 156}</p><p className="text-xs text-slate-500">Total</p></div>
                            <Car className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Chauffeurs</CardTitle></CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div><p className="text-2xl font-bold">{adminReport?.summary.activeDrivers || 18}</p><p className="text-xs text-slate-500">Actifs</p></div>
                            <Users className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">Santé Système</CardTitle></CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div><p className="text-2xl font-bold text-emerald-600">95%</p><p className="text-xs text-slate-500">GLM-Audit OK</p></div>
                            <Activity className="h-8 w-8 text-emerald-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end gap-2 mb-4">
                <Button variant="outline" onClick={handleRefreshData} disabled={refreshing}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} /> Actualiser
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Gestion des Chauffeurs</CardTitle></CardHeader>
                        <CardContent>
                            <ScrollArea className="h-96">
                                <div className="space-y-2">
                                    {[
                                        { name: 'Driver Test', plate: 'DK 1234 AB', status: 'En ligne', rides: 3, earnings: 2500 },
                                        { name: 'Ibrahima Ndiaye', plate: 'DK 5678 CD', status: 'En ligne', rides: 5, earnings: 4200 },
                                    ].map((driver, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                                <div><p className="font-medium">{driver.name}</p><p className="text-xs text-slate-600">{driver.plate}</p></div>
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

                    {auditLogs && (
                        <Card>
                            <CardHeader><CardTitle>Logs d'Audit Récents</CardTitle></CardHeader>
                            <CardContent>
                                <ScrollArea className="h-64">
                                    <div className="space-y-2">
                                        {auditLogs.map((log) => (
                                            <div key={log.id} className="p-2 border-b text-sm">
                                                <span className="font-bold">{log.action}</span> - {log.resource}
                                                <p className="text-xs text-slate-500">{new Date(log.createdAt).toLocaleString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="space-y-6">
                    <Card className="border-purple-200 dark:border-purple-800">
                        <CardHeader className="bg-purple-50 dark:bg-purple-900/20">
                            <CardTitle className="text-base">GLM-Audit Console</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium">Score Global</span>
                                    <span className="text-lg font-bold text-emerald-600">95%</span>
                                </div>
                                <Progress value={95} className="h-2" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3"><CardTitle className="text-base">Actions Rapides</CardTitle></CardHeader>
                        <CardContent className="space-y-2">
                            <Button variant="outline" className="w-full justify-start" size="sm" onClick={handleGenerateReport}>
                                <FileText className="h-4 w-4 mr-2" /> Générer rapport
                            </Button>
                            <Button variant="outline" className="w-full justify-start" size="sm" onClick={handleFullAudit}>
                                <Shield className="h-4 w-4 mr-2" /> Audit complet
                            </Button>
                            <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => setConfigDialogOpen(true)}>
                                <Settings className="h-4 w-4 mr-2" /> Configuration
                            </Button>
                            <Separator />
                            <Button variant="outline" className="w-full justify-start text-red-600" size="sm" onClick={handleLogout}>
                                <LogOut className="h-4 w-4 mr-2" /> Déconnexion
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
