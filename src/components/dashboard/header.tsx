import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Car, Activity, LogOut } from 'lucide-react'
import { User } from '@/types/axel'

interface DashboardHeaderProps {
    user: User | null
    handleLogout: () => void
}

export function DashboardHeader({ user, handleLogout }: DashboardHeaderProps) {
    return (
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
    )
}
