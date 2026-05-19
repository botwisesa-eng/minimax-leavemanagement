'use client'

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, Badge, RoleBadge } from '@/components/ui'
import { formatDateShort } from '@/lib/utils'
import { Users, Calendar, Mail, Building } from 'lucide-react'
import type { User } from '@/types'

interface UserWithQuota extends User {
  leaveQuotas: { totalQuota: number; usedQuota: number }[]
  _count: { leaveRequests: number }
}

interface UsersClientProps {
  initialUsers: UserWithQuota[]
}

export default function UsersPage({ initialUsers }: UsersClientProps) {
  const usersWithStats = initialUsers.map((user) => ({
    ...user,
    currentQuota: user.leaveQuotas[0] || { totalQuota: 12, usedQuota: 0 },
  }))

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kelola User</h1>
        <p className="text-slate-500 mt-1">
          Kelola semua user dan lihat statistik cuti mereka
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total User</p>
              <p className="text-2xl font-bold text-slate-900">{initialUsers.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Staff</p>
              <p className="text-2xl font-bold text-slate-900">
                {initialUsers.filter((u) => u.role === 'STAFF').length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Pengajuan</p>
              <p className="text-2xl font-bold text-slate-900">
                {initialUsers.reduce((sum, u) => sum + u._count.leaveRequests, 0)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar User</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Departemen
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Kuota Cuti
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    Total Pengajuan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {usersWithStats.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{user.name}</p>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-4 py-3">
                      {user.department ? (
                        <div className="flex items-center gap-1 text-sm text-slate-600">
                          <Building className="w-4 h-4" />
                          {user.department}
                        </div>
                      ) : (
                        <span className="text-sm text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 rounded-full"
                            style={{
                              width: `${(user.currentQuota.usedQuota / user.currentQuota.totalQuota) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-slate-600">
                          {user.currentQuota.totalQuota - user.currentQuota.usedQuota} / {user.currentQuota.totalQuota}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="default">{user._count.leaveRequests} pengajuan</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}