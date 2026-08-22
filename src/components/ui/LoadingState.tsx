import React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface LoadingStateProps {
  message?: string
  className?: string
}

export function LoadingState({ message = 'Loading...', className }: LoadingStateProps) {
  return (
    <div
      className={cn(
        'bento-card p-12 text-center flex flex-col items-center justify-center space-y-3',
        className
      )}
    >
      <Loader2 className="w-6 h-6 animate-spin text-[var(--text-primary)]" />
      <p className="text-xs font-semibold text-[var(--text-secondary)]">{message}</p>
    </div>
  )
}
