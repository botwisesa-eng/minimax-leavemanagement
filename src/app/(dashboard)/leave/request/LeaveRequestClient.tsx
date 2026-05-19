'use client'

import React from 'react'
import { LeaveForm } from '@/components/features/LeaveForm'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { Calendar, AlertCircle } from 'lucide-react'

interface LeaveRequestClientProps {
  availableQuota: number
}

export default function LeaveRequestClient({ availableQuota }: LeaveRequestClientProps) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Ajukan Cuti</h1>
        <p className="text-slate-500 mt-1">
          Ajukan permohonan cuti baru untuk periode yang diinginkan
        </p>
      </div>

      {/* Quota Info */}
      <Card className="border-l-4 border-l-primary-600">
        <CardContent className="flex items-center gap-4">
          <div className="p-3 bg-primary-50 rounded-lg">
            <Calendar className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Sisa Kuota Cuti Anda</p>
            <p className="text-2xl font-bold text-primary-600">{availableQuota} hari</p>
          </div>
          {availableQuota <= 3 && availableQuota > 0 && (
            <div className="ml-auto flex items-center gap-2 px-3 py-1.5 bg-yellow-50 rounded-lg">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">
                Kuota hampir habis
              </span>
            </div>
          )}
          {availableQuota === 0 && (
            <div className="ml-auto flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-700">
                Kuota habis
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Leave Form */}
      <LeaveForm />
    </div>
  )
}