import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST verify seller (toggle verification)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Get current seller status
    const seller = await db.seller.findUnique({
      where: { id },
      select: { verified: true },
    })

    if (!seller) {
      return NextResponse.json(
        { error: 'Seller not found' },
        { status: 404 }
      )
    }

    const updatedSeller = await db.seller.update({
      where: { id },
      data: {
        verified: !seller.verified,
      },
    })

    return NextResponse.json(updatedSeller)
  } catch (error) {
    console.error('Error verifying seller:', error)
    return NextResponse.json(
      { error: 'Failed to verify seller' },
      { status: 500 }
    )
  }
}
