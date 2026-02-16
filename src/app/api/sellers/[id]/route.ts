import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const seller = await db.seller.findUnique({
      where: { id },
      include: {
        products: {
          where: { active: true },
          take: 12,
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { products: { where: { active: true } } },
        },
      },
    })

    if (!seller) {
      return NextResponse.json({ error: 'Seller not found' }, { status: 404 })
    }

    return NextResponse.json(seller)
  } catch (error) {
    console.error('Error fetching seller:', error)
    return NextResponse.json(
      { error: 'Failed to fetch seller' },
      { status: 500 }
    )
  }
}
