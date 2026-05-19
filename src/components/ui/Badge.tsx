import React from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'sm' | 'md'
  className?: string
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  const variants = {
    default: 'bg-slate-100 text-slate-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  )
}

interface StatusBadgeProps {
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig = {
    PENDING: { variant: 'warning' as const, label: 'Menunggu' },
    APPROVED: { variant: 'success' as const, label: 'Disetujui' },
    REJECTED: { variant: 'danger' as const, label: 'Ditolak' },
  }

  const config = statusConfig[status] || { variant: 'default' as const, label: status }

  return (
    <Badge variant={config.variant} size="sm" className={className}>
      {config.label}
    </Badge>
  )
}

interface RoleBadgeProps {
  role: 'STAFF' | 'LEAD' | 'MANAGER'
  className?: string
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const roleConfig = {
    STAFF: { variant: 'info' as const, label: 'Staff' },
    LEAD: { variant: 'warning' as const, label: 'Supervisor' },
    MANAGER: { variant: 'danger' as const, label: 'Manager' },
  }

  const config = roleConfig[role] || { variant: 'default' as const, label: role }

  return (
    <Badge variant={config.variant} size="sm" className={className}>
      {config.label}
    </Badge>
  )
}