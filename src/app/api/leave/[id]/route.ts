import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { leaveApprovalSchema } from '@/lib/validations'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: params.id },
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
    })

    if (!leaveRequest) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 })
    }

    // Check access
    if (session.role === 'STAFF' && leaveRequest.userId !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    return NextResponse.json({ success: true, data: leaveRequest })
  } catch (error) {
    console.error('Get leave request error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only lead and manager can approve/reject
    if (session.role === 'STAFF') {
      return NextResponse.json(
        { error: 'Tidak memiliki izin untuk menyetujui/menolak cuti' },
        { status: 403 }
      )
    }

    const body = await request.json()

    // Validate input
    const validationResult = leaveApprovalSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      )
    }

    const { status, notes } = validationResult.data

    // Find the leave request
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: params.id },
      include: { user: true },
    })

    if (!leaveRequest) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 })
    }

    if (leaveRequest.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Pengajuan sudah diproses' },
        { status: 400 }
      )
    }

    // Update leave request
    const updatedRequest = await prisma.leaveRequest.update({
      where: { id: params.id },
      data: {
        status,
        approvedById: session.userId,
        approvalNotes: notes || null,
      },
    })

    // If approved, update leave quota
    if (status === 'APPROVED') {
      const startDate = new Date(leaveRequest.startDate)
      const endDate = new Date(leaveRequest.endDate)
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1

      const currentYear = new Date().getFullYear()

      await prisma.leaveQuota.upsert({
        where: {
          userId_year: {
            userId: leaveRequest.userId,
            year: currentYear,
          },
        },
        update: {
          usedQuota: {
            increment: days,
          },
        },
        create: {
          userId: leaveRequest.userId,
          year: currentYear,
          totalQuota: 12,
          usedQuota: days,
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: updatedRequest,
      message: status === 'APPROVED' ? 'Cuti berhasil disetujui' : 'Cuti berhasil ditolak',
    })
  } catch (error) {
    console.error('Update leave request error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}