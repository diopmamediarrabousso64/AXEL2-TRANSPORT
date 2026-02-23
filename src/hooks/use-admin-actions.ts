import { useState } from 'react'
import { toast } from 'sonner'
import { AdminReport, AuditLog } from '@/types/axel'

export function useAdminActions() {
    const [adminReport, setAdminReport] = useState<AdminReport | null>(null)
    const [auditLogs, setAuditLogs] = useState<AuditLog[] | null>(null)
    const [refreshing, setRefreshing] = useState(false)

    const handleGenerateReport = async () => {
        try {
            toast.info('Génération du rapport...')
            const response = await fetch('/api/admin/generate-report', { method: 'POST' })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error)
            setAdminReport(data.report)
            toast.success('Rapport généré')
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
        }
    }

    const handleFullAudit = async () => {
        try {
            const response = await fetch('/api/admin/full-audit?limit=50')
            const data = await response.json()
            if (!response.ok) throw new Error(data.error)
            setAuditLogs(data.auditLogs)
            toast.success('Audit récupéré')
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
        }
    }

    const handleConfiguration = async (newConfig: any) => {
        try {
            const response = await fetch('/api/admin/config', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newConfig),
            })
            if (!response.ok) throw new Error('Erreur configuration')
            toast.success('Configuration mise à jour')
            return true
        } catch (error: any) {
            toast.error('Erreur', { description: error.message })
            return false
        }
    }

    return {
        adminReport, auditLogs, refreshing, setRefreshing,
        handleGenerateReport, handleFullAudit, handleConfiguration
    }
}
