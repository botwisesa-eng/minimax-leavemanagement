'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Table, Pagination } from '@/components/ui/Table'
import { StatusBadge, Button } from '@/components/ui'
import { ConfirmModal } from '@/components/ui/Modal'
import { formatDateShort, calculateDays } from '@/lib/utils'
import type { LeaveRequest, LeaveStatus } from '@/types'
import { CheckCircle, XCircle, Eye, Clock } from 'lucide-react'

interface LeaveTableProps {
  requests: LeaveRequest[]
  totalPages: number
  currentPage: number
  onPageChange: (page: number) => void
  showActions?: boolean
  canApprove?: boolean
}

export function LeaveTable({
  requests,
  totalPages,
  currentPage,
  onPageChange,
  showActions = false,
  canApprove = false,
}: LeaveTableProps) {
  const router = useRouter()
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null)
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [approvalNotes, setApprovalNotes] = useState('')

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

  const columns = [
    {
      key: 'user',
      header: 'Nama',
      render: (item: LeaveRequest) => (
        <div>
          <p className="font-medium text-slate-900">{item.user?.name || '-'}</p>
          <p className="text-xs text-slate-500">{item.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Tanggal',
      render: (item: LeaveRequest) => (
        <div>
          <p className="text-sm text-slate-900">
            {formatDateShort(item.startDate)}
          </p>
          <p className="text-xs text-slate-500">s/d {formatDateShort(item.endDate)}</p>
        </div>
      ),
    },
    {
      key: 'days',
      header: 'Durasi',
      render: (item: LeaveRequest) => (
        <span className="text-sm font-medium">
          {calculateDays(item.startDate, item.endDate)} hari
        </span>
      ),
    },
    {
      key: 'reason',
      header: 'Alasan',
      className: 'max-w-xs',
      render: (item: LeaveRequest) => (
        <p className="text-sm text-slate-600 truncate" title={item.reason}>
          {item.reason}
        </p>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item: LeaveRequest) => <StatusBadge status={item.status} />,
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (item: LeaveRequest) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/leave/${item.id}`)}
            leftIcon={<Eye className="w-4 h-4" />}
          >
            Detail
          </Button>
          {showActions && canApprove && item.status === 'PENDING' && (
            <>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedRequest(item)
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
                  setSelectedRequest(item)
                  setIsRejectModalOpen(true)
                }}
                leftIcon={<XCircle className="w-4 h-4" />}
              >
                Tolak
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <Table
        columns={columns}
        data={requests}
        emptyMessage="Tidak ada pengajuan cuti"
      />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />

      {/* Approve Confirmation Modal */}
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

      {/* Reject Confirmation Modal */}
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