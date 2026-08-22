import { useState, useEffect } from 'react'
import { ShieldCheck, RefreshCw, Filter, Calendar } from 'lucide-react'
import { auditService } from '@/services/auditService'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { AuditLog } from '@/types'

export function AdminAuditLogs() {
  const toast = useToast()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadLogs = async () => {
    setIsLoading(true)
    try {
      const data = await auditService.getLogs(100)
      setLogs(data)
    } catch {
      toast.error('Failed to load audit trail')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const columns: Column<AuditLog>[] = [
    {
      key: 'action',
      header: 'Action / Event Type',
      sortable: true,
      render: (r) => <span className="mono-pill text-[10px] font-bold uppercase">{r.action}</span>,
    },
    {
      key: 'entity_type',
      header: 'Target Entity',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
          {r.entity_type} {r.entity_id ? `(${r.entity_id.slice(0, 8)}...)` : ''}
        </span>
      ),
    },
    {
      key: 'metadata',
      header: 'Metadata / Context',
      render: (r) => (
        <span className="text-[11px] text-[var(--text-secondary)] font-mono line-clamp-1">
          {JSON.stringify(r.metadata || {})}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Timestamp',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {new Date(r.created_at).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Security & Operational Audit Logs
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Immutable log of all user registrations, curriculum alterations, attendance commits, and grade entries.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={loadLogs}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh Audit Feed
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        searchKey="action"
        searchPlaceholder="Search audit actions (e.g. USER_CREATED)..."
        isLoading={isLoading}
        emptyMessage="No audit records found."
      />
    </div>
  )
}
