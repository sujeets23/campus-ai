import React from 'react'
import { cn } from '@/lib/utils'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'muted' | 'outline'
  hover?: boolean
}

export function Card({
  className,
  variant = 'default',
  hover = false,
  children,
  ...props
}: CardProps) {
  const variants = {
    default: 'bento-card',
    muted: 'bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-3xl',
    outline: 'bg-transparent border border-[var(--border-strong)] rounded-3xl',
  }

  return (
    <div
      className={cn(
        variants[variant],
        hover && 'hover:border-[var(--border-strong)] hover:shadow-md transition-all duration-200',
        'p-5 sm:p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
