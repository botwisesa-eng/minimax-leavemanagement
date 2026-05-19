'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select } from '@/components/ui'
import { StatusBadge, Badge } from '@/components/ui'
import { formatDateShort, calculateDays } from '@/lib/utils'
import type { Role, LeaveRequest } from '@/types'
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  AlertCircle,
} from 'lucide-react'
import { ConfirmModal } from '@/components/ui/Modal'

interface RequestsClientProps {
  pendingRequests: LeaveRequest[]
  allRequests: LeaveRequest[]
  userRole: Role
}

export default function RequestsPage({ pendingRequests, allRequests, userRole }: RequestsClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null)
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [approvalNotes, setApprovalNotes] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const displayRequests = activeTab === 'pending' ? pendingRequests : allRequests

  const filteredRequests = displayRequests.filter((request) => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      if (!request.user?.name.toLowerCase().includes(search) && !request.reason.toLowerCase().includes(search)) {
        return false
      }
    }
    if (statusFilter && request.status !== statusFilter) {
      return false
    }
    return true
  })

  const handleApprove = async () => {
    if (!selectedRequest) return
    setActionLoading(true)
    try {
      const response = await fetch(`/api/leave/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'APPROVED', notes: approvalNotes }),
      })

      if (!response.ok) {
        throw new Error('Gagal menyetujui cuti')
      }

      toast.success('Cuti berhasil disetujui')
      setIsApproveModalOpen(false)
      setSelectedRequest(null)
      setApprovalNotes('')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!selectedRequest) return
    setActionLoading(true)
    try {
      const response = await fetch(`/api/leave/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REJECTED', notes: approvalNotes }),
      })

      if (!response.ok) {
        throw new Error('Gagal menolak cuti')
      }

      toast.success('Cuti berhasil ditolak')
      setIsRejectModalOpen(false)
      setSelectedRequest(null)
      setApprovalNotes('')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setActionLoading(false)
    }
  }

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
        <h1 className="text-2xl font-bold text-slate-900">Kelola Pengajuan Cuti</h1>
        <p className="text-slate-500 mt-1">
          {userRole === 'MANAGER'
            ? 'Kelola dan setujui semua pengajuan cuti'
            : 'Kelola pengajuan cuti dari tim Anda'}
        </p>
      </div>

      {/* Pending Alert */}
      {pendingRequests.length > 0 && (
        <Card className="border-l-4 border-l-yellow-500 bg-yellow-50">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="font-semibold text-yellow-800">
                {pendingRequests.length} pengajuan menunggu persetujuan
              </p>
              <p className="text-sm text-yellow-700">
                Silakan tinjau dan proses pengajuan cuti dari tim Anda
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'pending'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Menunggu
            {pendingRequests.length > 0 && (
              <Badge variant="warning" size="sm">{pendingRequests.length}</Badge>
            )}
          </div>
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Semua
          </div>
        </button>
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
            {activeTab === 'all' && (
              <div className="w-full md:w-48">
                <Select
                  options={statusOptions}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pengajuanxx</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">
                {activeTab === 'pending'
                  ? 'Tidak ada pengajuan yang menunggu'
                  : 'Tidak ada pengajuan yang ditemukan'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                      Pegawai
                    </th>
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
                    {activeTab === 'pending' && (
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                        Aksi
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-slate-900">
                          {request.user?.name || '-'}
                        </p>
                        <p className="text-xs text-slate-500">{request.user?.email}</p>
                        {request.user?.department && (
                          <p className="text-xs text-slate-400">{request.user.department}</p>
                        )}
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
                      <td className="px-4 py-3 max-w-xs">
                        <p className="text-sm text-slate-600 truncate" title={request.reason}>
                          {request.reason}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={request.status} />
                        {request.approvedBy && (
                          <p className="text-xs text-slate-500 mt-1">
                            oleh {request.approvedBy.name}
                          </p>
                        )}
                      </td>
                      {activeTab === 'pending' && (
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                setSelectedRequest(request)
                                setIsApproveModalOpen(true)
                              }}
                              leftIcon={<CheckCircle className="w-4 h-4" />}
                            >
                              Setuju
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => {
                                setSelectedRequest(request)
                                setIsRejectModalOpen(true)
                              }}
                              leftIcon={<XCircle className="w-4 h-4" />}
                            >
                              Tolak
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approve Modal */}
      <ConfirmModal
        isOpen={isApproveModalOpen}
        onClose={() => {
          setIsApproveModalOpen(false)
          setSelectedRequest(null)
          setApprovalNotes('')
        }}
        onConfirm={handleApprove}
        title="Setujui Pengajuan Cuti"
        message={`Apakah Anda yakin ingin menyetujui cuti untuk ${selectedRequest?.user?.name}?`}
        confirmText="Setuju"
        variant="primary"
        isLoading={actionLoading}
      />

      {/* Reject Modal */}
      <ConfirmModal
        isOpen={isRejectModalOpen}
        onClose={() => {
          setIsRejectModalOpen(false)
          setSelectedRequest(null)
          setApprovalNotes('')
        }}
        onConfirm={handleReject}
        title="Tolak Pengajuan Cuti"
        message={`Apakah Anda yakin ingin menolak cuti untuk ${selectedRequest?.user?.name}?`}
        confirmText="Tolak"
        variant="danger"
        isLoading={actionLoading}
      />
    </div>
  )
}