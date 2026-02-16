import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST approve seller
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const seller = await db.seller.update({
      where: { id },
      data: {
        status: 'APPROVED',
      },
    })

    return NextResponse.json(seller)
  } catch (error) {
    console.error('Error approving seller:', error)
    return NextResponse.json(
      { error: 'Failed to approve seller' },
      { status: 500 }
    )
  }
}
