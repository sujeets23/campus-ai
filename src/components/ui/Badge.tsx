import React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'solid' | 'outline' | 'dot'
  size?: 'sm' | 'md'
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const base =
    'inline-flex items-center font-mono font-bold tracking-tight rounded-full select-none'

  const variants = {
    default: 'mono-pill',
    solid:
      'bg-black text-white dark:bg-white dark:text-black border border-black dark:border-white',
    outline:
      'border border-[var(--border-strong)] text-[var(--text-secondary)] bg-transparent',
    dot: 'mono-pill gap-1.5',
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-0.5 text-xs',
  }

  return (
    <span className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {variant === 'dot' && <span className="green-dot" />}
      {children}
    </span>
  )
}
