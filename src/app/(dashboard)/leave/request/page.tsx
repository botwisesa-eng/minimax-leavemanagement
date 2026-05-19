import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import LeaveRequestPage from './LeaveRequestClient'

async function getLeaveQuota(userId: string) {
  const currentYear = new Date().getFullYear()
  return prisma.leaveQuota.findUnique({
    where: {
      userId_year: {
        userId,
        year: currentYear,
      },
    },
  })
}

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const leaveQuota = await getLeaveQuota(session.userId)
  const availableQuota = (leaveQuota?.totalQuota || 12) - (leaveQuota?.usedQuota || 0)

  return <LeaveRequestPage availableQuota={availableQuota} />
}