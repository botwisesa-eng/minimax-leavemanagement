'use client'

import React, { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import type { Role } from '@/types'

interface LayoutProps {
  children: React.ReactNode
  user: {
    name: string
    email: string
    role: Role
  }
}

export function Layout({ children, user }: LayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        role={user.role}
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      <div
        className={`transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}
      >
        <Header user={user} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}