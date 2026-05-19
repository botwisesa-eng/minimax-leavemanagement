import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import RequestsPage from './RequestsClient'

async function getRequestsForApproval() {
  const requests = await prisma.leaveRequest.findMany({
    where: { status: 'PENDING' },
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
    orderBy: { createdAt: 'asc' },
  })

  return requests
}

async function getAllRequests() {
  const requests = await prisma.leaveRequest.findMany({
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
    take: 100,
  })

  return requests
}

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  // Only lead and manager can access
  if (session.role === 'STAFF') {
    redirect('/dashboard')
  }

  const pendingRequests = await getRequestsForApproval()
  const allRequests = await getAllRequests()

  return (
    <RequestsPage
      pendingRequests={pendingRequests}
      allRequests={allRequests}
      userRole={session.role}
    />
  )
}