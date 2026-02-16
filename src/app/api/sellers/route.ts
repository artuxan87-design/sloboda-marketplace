import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const sellers = await db.seller.findMany({
      where: {
        status: 'APPROVED',
      },
      include: {
        _count: {
          select: { products: { where: { active: true } } },
        },
      },
      orderBy: {
        rating: 'desc',
      },
    })

    return NextResponse.json(sellers)
  } catch (error) {
    console.error('Error fetching sellers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sellers' },
      { status: 500 }
    )
  }
}
