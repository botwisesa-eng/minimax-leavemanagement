import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { leaveRequestSchema } from '@/lib/validations'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')

    // Build query filters
    const where: any = {}

    // Role-based filtering
    if (session.role === 'STAFF') {
      where.userId = session.userId
    } else if (session.role === 'LEAD') {
      // Lead can see requests from staff members
      where.user = { role: 'STAFF' }
    }
    // MANAGER can see all

    // Apply filters
    if (status) {
      where.status = status
    }

    if (userId && session.role !== 'STAFF') {
      where.userId = userId
    }

    // Get total count
    const total = await prisma.leaveRequest.count({ where })

    // Get requests with pagination
    const requests = await prisma.leaveRequest.findMany({
      where,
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
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })

    return NextResponse.json({
      success: true,
      data: requests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get leave requests error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only staff can create leave requests
    if (session.role !== 'STAFF') {
      return NextResponse.json(
        { error: 'Hanya staff yang dapat mengajukan cuti' },
        { status: 403 }
      )
    }

    const body = await request.json()

    // Validate input
    const validationResult = leaveRequestSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      )
    }

    const { startDate, endDate, reason } = validationResult.data

    // Calculate days
    const start = new Date(startDate)
    const end = new Date(endDate)
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

    // Check leave quota
    const currentYear = new Date().getFullYear()
    const leaveQuota = await prisma.leaveQuota.findUnique({
      where: {
        userId_year: {
          userId: session.userId,
          year: currentYear,
        },
      },
    })

    const availableQuota = (leaveQuota?.totalQuota || 12) - (leaveQuota?.usedQuota || 0)

    if (days > availableQuota) {
      return NextResponse.json(
        { error: `Kuota tidak mencukupi. Sisa quota: ${availableQuota} hari` },
        { status: 400 }
      )
    }

    // Create leave request
    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        userId: session.userId,
        startDate: start,
        endDate: end,
        reason,
        status: 'PENDING',
      },
    })

    return NextResponse.json({
      success: true,
      data: leaveRequest,
      message: 'Pengajuan cuti berhasil diajukan',
    })
  } catch (error) {
    console.error('Create leave request error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}