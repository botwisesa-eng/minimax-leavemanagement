'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { leaveRequestSchema, type LeaveRequestInput } from '@/lib/validations'
import { Calendar } from 'lucide-react'

interface LeaveFormProps {
  onSuccess?: () => void
}

export function LeaveForm({ onSuccess }: LeaveFormProps) {
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeaveRequestInput>({
    resolver: zodResolver(leaveRequestSchema),
  })

  const onSubmit = async (data: LeaveRequestInput) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Gagal mengajukan cuti')
      }

      toast.success('Pengajuan cuti berhasil diajukan!')
      reset()
      onSuccess?.()
    } catch (error: any) {
      toast.error(error.message || 'Terjadi kesalahan')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Calendar className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <CardTitle>Ajukan Cuti</CardTitle>
            <CardDescription>
              Isi formulir di bawah untuk mengajukan cuti baru
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              {...register('startDate')}
              type="date"
              label="Tanggal Mulai"
              error={errors.startDate?.message}
              min={new Date().toISOString().split('T')[0]}
            />
            <Input
              {...register('endDate')}
              type="date"
              label="Tanggal Selesai"
              error={errors.endDate?.message}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <Textarea
            {...register('reason')}
            label="Alasan Cuti"
            placeholder="Jelaskan alasan pengajuan cuti Anda..."
            rows={4}
            error={errors.reason?.message}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
            >
              Reset
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              leftIcon={<Calendar className="w-4 h-4" />}
            >
              Ajukan Cuti
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}