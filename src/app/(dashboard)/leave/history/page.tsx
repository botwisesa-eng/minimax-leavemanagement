import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import LeaveHistoryPage from './LeaveHistoryClient'

async function getLeaveHistory(userId: string, role: string) {
  const baseWhere: any = {}

  if (role === 'STAFF') {
    baseWhere.userId = userId
  } else if (role === 'LEAD') {
    baseWhere.user = { role: 'STAFF' }
  }

  const requests = await prisma.leaveRequest.findMany({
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
      approvedBy: {
        select: {
          name: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return requests
}

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const requests = await getLeaveHistory(session.userId, session.role)

  return <LeaveHistoryPage initialRequests={requests} userRole={session.role} />
}