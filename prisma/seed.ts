import { PrismaClient, Role, LeaveStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Clear existing data
  await prisma.leaveQuota.deleteMany()
  await prisma.leaveRequest.deleteMany()
  await prisma.user.deleteMany()

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 12)
  const currentYear = new Date().getFullYear()

  const manager = await prisma.user.create({
    data: {
      name: 'Michael Chen',
      email: 'michael@company.com',
      password: hashedPassword,
      role: Role.MANAGER,
      department: 'Operations',
    },
  })

  const lead = await prisma.user.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah@company.com',
      password: hashedPassword,
      role: Role.LEAD,
      department: 'Engineering',
    },
  })

  const staff = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@company.com',
      password: hashedPassword,
      role: Role.STAFF,
      department: 'Engineering',
    },
  })

  const staff2 = await prisma.user.create({
    data: {
      name: 'Emily Watson',
      email: 'emily@company.com',
      password: hashedPassword,
      role: Role.STAFF,
      department: 'Engineering',
    },
  })

  console.log('✅ Users created')

  // Create leave quotas for all users
  const users = [manager, lead, staff, staff2]
  for (const user of users) {
    await prisma.leaveQuota.create({
      data: {
        userId: user.id,
        totalQuota: 12,
        usedQuota: 0,
        year: currentYear,
      },
    })

    // Create quotas for previous year
    await prisma.leaveQuota.create({
      data: {
        userId: user.id,
        totalQuota: 12,
        usedQuota: Math.floor(Math.random() * 5),
        year: currentYear - 1,
      },
    })
  }

  console.log('✅ Leave quotas created')

  // Create sample leave requests
  const leaveRequests = [
    {
      userId: staff.id,
      startDate: new Date(currentYear, 2, 15),
      endDate: new Date(currentYear, 2, 17),
      reason: 'Family vacation',
      status: LeaveStatus.APPROVED,
      approvedById: lead.id,
      approvalNotes: 'Enjoy your vacation!',
    },
    {
      userId: staff.id,
      startDate: new Date(currentYear, 5, 10),
      endDate: new Date(currentYear, 5, 12),
      reason: 'Personal appointment',
      status: LeaveStatus.PENDING,
    },
    {
      userId: staff2.id,
      startDate: new Date(currentYear, 3, 1),
      endDate: new Date(currentYear, 3, 3),
      reason: 'Medical checkup',
      status: LeaveStatus.APPROVED,
      approvedById: lead.id,
    },
    {
      userId: staff2.id,
      startDate: new Date(currentYear, 6, 20),
      endDate: new Date(currentYear, 6, 25),
      reason: 'Annual leave',
      status: LeaveStatus.PENDING,
    },
    {
      userId: lead.id,
      startDate: new Date(currentYear, 1, 5),
      endDate: new Date(currentYear, 1, 7),
      reason: 'Team building event',
      status: LeaveStatus.APPROVED,
      approvedById: manager.id,
    },
  ]

  for (const request of leaveRequests) {
    await prisma.leaveRequest.create({
      data: request,
    })
  }

  console.log('✅ Sample leave requests created')

  // Update used quota for approved requests
  const approvedRequests = await prisma.leaveRequest.findMany({
    where: { status: LeaveStatus.APPROVED },
  })

  for (const request of approvedRequests) {
    const days = Math.ceil(
      (request.endDate.getTime() - request.startDate.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1

    await prisma.leaveQuota.update({
      where: {
        userId_year: {
          userId: request.userId,
          year: currentYear,
        },
      },
      data: {
        usedQuota: {
          increment: days,
        },
      },
    })
  }

  console.log('✅ Leave quotas updated')
  console.log('🎉 Seed completed successfully!')
  console.log('')
  console.log('Test accounts:')
  console.log('  Staff: john@company.com / password123')
  console.log('  Lead:  sarah@company.com / password123')
  console.log('  Manager: michael@company.com / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })