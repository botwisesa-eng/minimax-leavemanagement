import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DashboardContent } from './DashboardContent'

async function getDashboardData(userId: string, role: string) {
  const currentYear = new Date().getFullYear()

  // Get leave quota
  const leaveQuota = await prisma.leaveQuota.findUnique({
    where: {
      userId_year: {
        userId,
        year: currentYear,
      },
    },
  })

  // Base query for leave requests
  const baseWhere: any = {}

  // Role-based filtering
  if (role === 'STAFF') {
    baseWhere.userId = userId
  } else if (role === 'LEAD') {
    baseWhere.user = {
      role: 'STAFF',
    }
  }
  // MANAGER can see all

  // Get stats
  const [totalRequests, pendingRequests, approvedRequests, rejectedRequests] = await Promise.all([
    prisma.leaveRequest.count({ where: baseWhere }),
    prisma.leaveRequest.count({ where: { ...baseWhere, status: 'PENDING' } }),
    prisma.leaveRequest.count({ where: { ...baseWhere, status: 'APPROVED' } }),
    prisma.leaveRequest.count({ where: { ...baseWhere, status: 'REJECTED' } }),
  ])

  // Get recent requests
  const recentRequests = await prisma.leaveRequest.findMany({
    where: baseWhere,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          department: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  return {
    stats: {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      availableQuota: (leaveQuota?.totalQuota || 12) - (leaveQuota?.usedQuota || 0),
      usedQuota: leaveQuota?.usedQuota || 0,
      totalQuota: leaveQuota?.totalQuota || 12,
    },
    recentRequests,
  }
}

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const data = await getDashboardData(session.userId, session.role)

  return <DashboardContent userRole={session.role} data={data} />
}