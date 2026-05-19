'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { getRoleLabel } from '@/lib/utils'
import type { Role } from '@/types'
import {
  LayoutDashboard,
  CalendarPlus,
  History,
  Users,
  Settings,
  ChevronLeft,
  Building2,
} from 'lucide-react'

interface SidebarProps {
  role: Role
  isCollapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ role, isCollapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()

  const getNavigationItems = () => {
    const commonItems = [
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        name: 'Ajukan Cuti',
        href: '/leave/request',
        icon: CalendarPlus,
      },
      {
        name: 'Riwayat Cuti',
        href: '/leave/history',
        icon: History,
      },
    ]

    if (role === 'LEAD' || role === 'MANAGER') {
      commonItems.push({
        name: 'Kelola Cuti',
        href: '/dashboard/requests',
        icon: CalendarPlus,
      })
    }

    if (role === 'MANAGER') {
      commonItems.push({
        name: 'Kelola User',
        href: '/dashboard/users',
        icon: Users,
      })
    }

    return commonItems
  }

  const navigationItems = getNavigationItems()

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-white border-r border-slate-200 transition-all duration-300 z-40',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex flex-col h-full">
        {/* Logo & Brand */}
        <div className={cn(
          'flex items-center h-16 px-4 border-b border-slate-200',
          isCollapsed ? 'justify-center' : 'gap-3'
        )}>
          <div className="flex items-center justify-center w-10 h-10 bg-primary-600 rounded-lg">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-sm font-bold text-slate-900">Sistem Cuti</h1>
              <p className="text-xs text-slate-500">Online</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-50',
                  isCollapsed && 'justify-center'
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-primary-600')} />
                {!isCollapsed && (
                  <span className="text-sm font-medium">{item.name}</span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Role Badge & Collapse Button */}
        <div className="px-2 pb-4 space-y-2">
          {!isCollapsed && (
            <div className="px-3 py-2 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-1">Role</p>
              <p className="text-sm font-semibold text-slate-900">{getRoleLabel(role)}</p>
            </div>
          )}
          <button
            onClick={onToggle}
            className={cn(
              'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors',
              isCollapsed && 'justify-center'
            )}
          >
            <ChevronLeft className={cn('w-5 h-5', isCollapsed && 'rotate-180')} />
            {!isCollapsed && <span className="text-sm font-medium">Collapse</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}