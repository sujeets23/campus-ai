import React, { useState } from 'react'
import {
  Trash2,
  RotateCcw,
  Clock,
  User,
  Search,
  AlertTriangle,
  FileText,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { ActionConfirmModal } from './ActionConfirmModal'
import { formatDate } from '@/lib/utils'
import type { DeletedItemRecord } from '@/types'

export interface RecentlyDeletedViewProps {
  moduleName: string
  items: DeletedItemRecord[]
  onRestore: (id: string) => Promise<void> | void
  onPermanentDelete: (id: string) => Promise<void> | void
  isLoading?: boolean
  emptyMessage?: string
}

export function RecentlyDeletedView({
  moduleName,
  items,
  onRestore,
  onPermanentDelete,
  isLoading = false,
  emptyMessage,
}: RecentlyDeletedViewProps) {
  const [search, setSearch] = useState('')
  const [targetForRestore, setTargetForRestore] = useState<DeletedItemRecord | null>(null)
  const [targetForDelete, setTargetForDelete] = useState<DeletedItemRecord | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const filteredItems = items.filter((item) => {
    const q = search.toLowerCase()
    return (
      item.title.toLowerCase().includes(q) ||
      (item.deleted_by_name && item.deleted_by_name.toLowerCase().includes(q)) ||
      (item.metadata && JSON.stringify(item.metadata).toLowerCase().includes(q))
    )
  })

  const handleConfirmRestore = async () => {
    if (!targetForRestore) return
    setActionLoading(true)
    try {
      await onRestore(targetForRestore.id)
      setTargetForRestore(null)
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmHardDelete = async () => {
    if (!targetForDelete) return
    setActionLoading(true)
    try {
      await onPermanentDelete(targetForDelete.id)
      setTargetForDelete(null)
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-4 text-left animate-in fade-in duration-200">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {moduleName} · Recently Deleted
              </h3>
              <span className="mono-pill text-[10px] font-bold text-red-500">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Soft-deleted records can be safely restored to the active roster or permanently erased.
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <div className="w-full sm:w-64">
            <Input
              placeholder={`Search deleted ${moduleName.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8.5 text-xs"
            />
          </div>
        )}
      </div>

      {/* Items list */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
          Loading recycle bin records...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 text-center bento-card space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
            <Trash2 className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {search ? 'No matching deleted items found' : `Recycle Bin is Empty`}
          </p>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            {search
              ? 'Try modifying your search query.'
              : emptyMessage || `All deleted ${moduleName.toLowerCase()} items have been restored or cleared.`}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bento-card p-4 sm:p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-red-500/30 transition-all"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="mono-pill text-[10px] bg-red-500/10 text-red-500 font-bold border-red-500/20">
                    DELETED
                  </span>
                  <span className="mono-pill text-[10px] font-bold">
                    {item.module || moduleName}
                  </span>
                  <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {item.title}
                  </h4>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] flex-wrap">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[var(--text-muted)]" />
                    <span>Deleted: {item.deleted_at ? new Date(item.deleted_at).toLocaleString() : 'Recently'}</span>
                  </span>
                  {item.deleted_by_name && (
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-[var(--text-muted)]" />
                      <span>By: {item.deleted_by_name}</span>
                    </span>
                  )}
                  {item.metadata && Object.entries(item.metadata).map(([k, v]) => (
                    <span key={k} className="mono-pill text-[9px]">
                      {k}: {String(v)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setTargetForRestore(item)}
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  className="text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30"
                >
                  Restore
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setTargetForDelete(item)}
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Delete Forever
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Restore Confirmation Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(targetForRestore)}
        onClose={() => setTargetForRestore(null)}
        onConfirm={handleConfirmRestore}
        title={`Restore ${moduleName} Record`}
        message={`Are you sure you want to restore "${targetForRestore?.title}"? It will immediately return to the active ${moduleName.toLowerCase()} list.`}
        confirmText="Restore Record"
        variant="success"
        isLoading={actionLoading}
      />

      {/* Permanent Delete Confirmation Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(targetForDelete)}
        onClose={() => setTargetForDelete(null)}
        onConfirm={handleConfirmHardDelete}
        title={`Permanently Delete ${moduleName} Record`}
        message={`Are you sure you want to permanently erase "${targetForDelete?.title}"?`}
        confirmText="Permanently Erase"
        variant="danger"
        severity="high"
        subtext="This action will hard-delete the entry from the database."
        isLoading={actionLoading}
      />
    </div>
  )
}
