import React from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { AlertTriangle, AlertCircle, HelpCircle, CheckCircle2, Trash2 } from 'lucide-react'

export interface ActionConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'primary' | 'success'
  isLoading?: boolean
  severity?: 'normal' | 'high'
  subtext?: string
}

export function ActionConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm Action',
  cancelText = 'Cancel',
  variant = 'primary',
  isLoading = false,
  severity = 'normal',
  subtext,
}: ActionConfirmModalProps) {
  const getIcon = () => {
    if (variant === 'danger') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 flex-shrink-0">
          <Trash2 className="w-5 h-5" />
        </div>
      )
    }
    if (variant === 'warning') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 flex-shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
      )
    }
    if (variant === 'success') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 flex-shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      )
    }
    return (
      <div className="w-11 h-11 rounded-2xl bg-black/5 dark:bg-white/10 border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-primary)] flex-shrink-0">
        <HelpCircle className="w-5 h-5" />
      </div>
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md" showCloseButton={!isLoading}>
      <div className="space-y-4 text-left">
        <div className="flex items-start gap-3.5">
          {getIcon()}
          <div className="space-y-1 flex-1">
            <h4 className="text-base font-bold text-[var(--text-primary)] leading-tight">{title}</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{message}</p>
            {subtext && (
              <p className="text-[11px] text-[var(--text-muted)] italic pt-0.5">{subtext}</p>
            )}
          </div>
        </div>

        {severity === 'high' && (
          <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold">
              Warning: This action is permanent and cannot be undone. Data will be completely erased.
            </span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
