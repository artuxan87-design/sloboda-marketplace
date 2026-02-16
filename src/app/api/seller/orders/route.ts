import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Get seller ID from cookie
async function getSellerId(): Promise<string | null> {
  const cookieStore = await cookies()
  const tempUserId = cookieStore.get('temp_user_id')?.value

  if (!tempUserId) {
    return null
  }

  const user = await db.user.findUnique({
    where: { id: tempUserId },
    include: { seller: true },
  })

  return user?.seller?.id || null
}

// GET - Get seller's orders
export async function GET(request: NextRequest) {
  try {
    const sellerId = await getSellerId()

    if (!sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '0')

    const orders = await db.order.findMany({
      where: { sellerId },
      include: {
        items: {
          select: {
            id: true,
            productId: true,
            productName: true,
            productImage: true,
            price: true,
            quantity: true,
            unit: true,
            total: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      ...(limit > 0 ? { take: limit } : {}),
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Error fetching seller orders:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить заказы' },
      { status: 500 }
    )
  }
}
