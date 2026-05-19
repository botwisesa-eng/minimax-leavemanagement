'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent, Button, Select } from '@/components/ui'
import { StatusBadge } from '@/components/ui/Badge'
import { formatDateShort, calculateDays } from '@/lib/utils'
import type { Role, LeaveRequest } from '@/types'
import { Calendar, Filter, Search } from 'lucide-react'

interface LeaveHistoryClientProps {
  initialRequests: LeaveRequest[]
  userRole: Role
}

export default function LeaveHistoryPage({ initialRequests, userRole }: LeaveHistoryClientProps) {
  const router = useRouter()
  const [requests] = useState(initialRequests)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')

  const filteredRequests = requests.filter((request) => {
    // Status filter
    if (statusFilter && request.status !== statusFilter) {
      return false
    }
    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      return (
        request.user?.name.toLowerCase().includes(search) ||
        request.reason.toLowerCase().includes(search)
      )
    }
    return true
  })

  const statusOptions = [
    { value: '', label: 'Semua Status' },
    { value: 'PENDING', label: 'Menunggu' },
    { value: 'APPROVED', label: 'Disetujui' },
    { value: 'REJECTED', label: 'Ditolak' },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Riwayat Cuti</h1>
        <p className="text-slate-500 mt-1">
          Lihat semua pengajuan cuti Anda dan statusnya
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Cari berdasarkan nama atau alasan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="w-full md:w-48">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Daftar Pengajuan Cuti</CardTitle>
            <span className="text-sm text-slate-500">
              {filteredRequests.length} pengajuan
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">
                {searchTerm || statusFilter
                  ? 'Tidak ada pengajuan yang cocok dengan filter'
                  : 'Belum ada pengajuan cuti'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Tanggal Pengajuan
                    </th>
                    {userRole !== 'STAFF' && (
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                        Pegawai
                      </th>
                    )}
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Periode Cuti
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Durasi
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Alasan
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="text-sm text-slate-900">
                          {formatDateShort(request.createdAt)}
                        </p>
                      </td>
                      {userRole !== 'STAFF' && request.user && (
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-slate-900">
                            {request.user.name}
                          </p>
                          <p className="text-xs text-slate-500">{request.user.email}</p>
                        </td>
                      )}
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
                      <td className="px-4 py-3 max-w-xs">
                        <p className="text-sm text-slate-600 truncate" title={request.reason}>
                          {request.reason}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={request.status} />
                        {request.approvalNotes && (
                          <p className="text-xs text-slate-500 mt-1 max-w-xs truncate" title={request.approvalNotes}>
                            Catatan: {request.approvalNotes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/leave/${request.id}`)}
                        >
                          Detail
                        </Button>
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