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

// PATCH - Update order status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sellerId = await getSellerId()
    const { id } = await params

    if (!sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    // Verify order belongs to seller
    const order = await db.order.findFirst({
      where: { id, sellerId },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Заказ не найден' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { status } = body

    // Validate status
    const validStatuses = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Некорректный статус' },
        { status: 400 }
      )
    }

    // Update order status
    const updatedOrder = await db.order.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json({ order: updatedOrder })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Не удалось обновить заказ' },
      { status: 500 }
    )
  }
}
