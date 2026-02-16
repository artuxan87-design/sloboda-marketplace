import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST reject seller
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const seller = await db.seller.update({
      where: { id },
      data: {
        status: 'REJECTED',
      },
    })

    return NextResponse.json(seller)
  } catch (error) {
    console.error('Error rejecting seller:', error)
    return NextResponse.json(
      { error: 'Failed to reject seller' },
      { status: 500 }
    )
  }
}
