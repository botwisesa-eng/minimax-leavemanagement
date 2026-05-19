import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import UsersPage from './UsersClient'

async function getAllUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      createdAt: true,
      updatedAt: true,
      leaveQuotas: {
        where: {
          year: new Date().getFullYear(),
        },
        select: {
          totalQuota: true,
          usedQuota: true,
        },
      },
      _count: {
        select: {
          leaveRequests: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  })
}

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  // Only manager can access
  if (session.role !== 'MANAGER') {
    redirect('/dashboard')
  }

  const users = await getAllUsers()

  return <UsersPage initialUsers={users as any} />
}