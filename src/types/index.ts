import { Role, LeaveStatus } from '@prisma/client'

export { Role, LeaveStatus }

export interface User {
  id: string
  name: string
  email: string
  role: Role
  department: string | null
  createdAt: Date
  updatedAt: Date
}

export interface LeaveRequest {
  id: string
  userId: string
  startDate: Date
  endDate: Date
  reason: string
  status: LeaveStatus
  approvedById: string | null
  approvalNotes: string | null
  createdAt: Date
  updatedAt: Date
  user?: User
  approvedBy?: User | { name: string } | null
}

export interface LeaveQuota {
  id: string
  userId: string
  totalQuota: number
  usedQuota: number
  year: number
  createdAt: Date
  updatedAt: Date
}

export interface AuthPayload {
  userId: string
  email: string
  role: Role
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

export interface PaginationParams {
  page: number
  limit: number
  total?: number
}

export interface LeaveRequestInput {
  startDate: string
  endDate: string
  reason: string
}

export interface LeaveApprovalInput {
  status: 'APPROVED' | 'REJECTED'
  notes?: string
}

export interface DashboardStats {
  totalRequests: number
  pendingRequests: number
  approvedRequests: number
  rejectedRequests: number
  availableQuota: number
  usedQuota: number
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}