'use client'

import React from 'react'
import Link from 'next/link'
import { StatsCard } from '@/components/features/StatsCard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { StatusBadge, Button } from '@/components/ui'
import { formatDateShort, calculateDays } from '@/lib/utils'
import type { Role } from '@/types'
import {
  CalendarCheck,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  ClipboardList,
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface DashboardData {
  stats: {
    totalRequests: number
    pendingRequests: number
    approvedRequests: number
    rejectedRequests: number
    availableQuota: number
    usedQuota: number
    totalQuota: number
  }
  recentRequests: Array<{
    id: string
    startDate: Date | string
    endDate: Date | string
    status: string
    user: {
      name: string
      email: string
    }
  }>
}

interface DashboardContentProps {
  userRole: Role
  data: DashboardData
}

export function DashboardContent({ userRole, data }: DashboardContentProps) {
  const router = useRouter()
  const { stats, recentRequests } = data

  const statCards = [
    {
      title: 'Total Pengajuan',
      value: stats.totalRequests,
      icon: ClipboardList,
      variant: 'default' as const,
    },
    {
      title: 'Menunggu',
      value: stats.pendingRequests,
      icon: Clock,
      variant: 'warning' as const,
    },
    {
      title: 'Disetujui',
      value: stats.approvedRequests,
      icon: CheckCircle,
      variant: 'success' as const,
    },
    {
      title: 'Ditolak',
      value: stats.rejectedRequests,
      icon: XCircle,
      variant: 'danger' as const,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          Selamat datang di Sistem Pengajuan Cuti Online
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            variant={stat.variant}
          />
        ))}
      </div>

      {/* Leave Quota Card (for Staff) or Quick Actions (for others) */}
      {userRole === 'STAFF' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quota Card */}
          <Card>
            <CardHeader>
              <CardTitle>Kuota Cuti</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-slate-500">Sisa Kuota</p>
                  <p className="text-3xl font-bold text-primary-600">
                    {stats.availableQuota}
                  </p>
                  <p className="text-sm text-slate-400">hari</p>
                </div>
                <div className="w-24 h-24 relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#e2e8f0"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#dc2626"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${(stats.usedQuota / stats.totalQuota) * 251.2} 251.2`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-semibold text-slate-600">
                      {Math.round((stats.usedQuota / stats.totalQuota) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-sm text-slate-500">
                <span className="font-medium text-slate-700">{stats.usedQuota}</span> dari{' '}
                <span className="font-medium text-slate-700">{stats.totalQuota}</span> hari
                telah digunakan
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Aksi Cepat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/leave/request">
                  <Button className="w-full justify-start" leftIcon={<Calendar className="w-4 h-4" />}>
                    Ajukan Cuti Baru
                  </Button>
                </Link>
                <Link href="/leave/history">
                  <Button variant="outline" className="w-full justify-start" leftIcon={<ClipboardList className="w-4 h-4" />}>
                    Lihat Riwayat Cuti
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Requests Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Pengajuan Cuti Terbaru</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(userRole === 'STAFF' ? '/leave/history' : '/dashboard/requests')}
            >
              Lihat Semua
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {recentRequests.length === 0 ? (
            <div className="p-8 text-center">
              <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">Belum ada pengajuan cuti</p>
              {userRole === 'STAFF' && (
                <Link href="/leave/request">
                  <Button className="mt-4" size="sm">
                    Ajukan Cuti Sekarang
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Nama
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Tanggal
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Durasi
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {recentRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-slate-900">
                          {request.user.name}
                        </p>
                        <p className="text-xs text-slate-500">{request.user.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-slate-900">
                          {formatDateShort(request.startDate)}
                        </p>
                        <p className="text-xs text-slate-500">
                          s/d {formatDateShort(request.endDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium">
                          {calculateDays(request.startDate, request.endDate)} hari
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={request.status as any} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}