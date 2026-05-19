'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { RoleBadge } from '@/components/ui/Badge'
import { getInitials } from '@/lib/utils'
import type { Role } from '@/types'
import { LogOut, User } from 'lucide-react'

interface HeaderProps {
  user: {
    name: string
    email: string
    role: Role
  }
}

export function Header({ user }: HeaderProps) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
      router.refresh()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Spacer for sidebar */}
        <div className="w-64" />

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* User Info */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-full">
              <span className="text-sm font-semibold text-primary-700">
                {getInitials(user.name)}
              </span>
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          {/* Role Badge */}
          <RoleBadge role={user.role} />

          {/* Divider */}
          <div className="w-px h-8 bg-slate-200" />

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}