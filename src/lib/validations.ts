import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export const leaveRequestSchema = z.object({
  startDate: z.string().min(1, 'Tanggal mulai harus diisi'),
  endDate: z.string().min(1, 'Tanggal akhir harus diisi'),
  reason: z.string().min(10, 'Alasan minimal 10 karakter'),
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return start <= end
}, {
  message: 'Tanggal akhir harus setelah tanggal mulai',
  path: ['endDate'],
})

export const leaveApprovalSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type LeaveRequestInput = z.infer<typeof leaveRequestSchema>
export type LeaveApprovalInput = z.infer<typeof leaveApprovalSchema>