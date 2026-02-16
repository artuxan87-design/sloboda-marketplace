import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Generate order number
function generateOrderNumber(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `SLB-${dateStr}-${random}`
}

// POST - Create order
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const tempUserId = cookieStore.get('temp_user_id')?.value

    if (!tempUserId) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    const body = await request.json()
    const {
      customerName,
      customerPhone,
      customerEmail,
      deliveryAddress,
      deliveryCity,
      deliveryRegion,
      deliveryZip,
      deliveryMethod,
      deliveryComment,
      comment,
    } = body

    // Get cart items
    const cartItems = await db.cartItem.findMany({
      where: { userId: tempUserId },
      include: {
        product: {
          include: { seller: true },
        },
      },
    })

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Group items by seller (for simplicity, we'll create orders per seller)
    const itemsBySeller = new Map<string, typeof cartItems>()

    for (const item of cartItems) {
      const sellerId = item.product.sellerId
      if (!itemsBySeller.has(sellerId)) {
        itemsBySeller.set(sellerId, [])
      }
      itemsBySeller.get(sellerId)!.push(item)
    }

    // Create orders for each seller
    const orders = []

    for (const [sellerId, items] of itemsBySeller) {
      const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      )

      const orderNumber = generateOrderNumber()

      const order = await db.order.create({
        data: {
          orderNumber,
          userId: tempUserId,
          sellerId,
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          deliveryCity,
          deliveryRegion,
          deliveryZip,
          deliveryMethod,
          deliveryComment,
          comment,
          subtotal,
          total: subtotal,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              productImage: item.product.mainImage,
              price: item.product.price,
              quantity: item.quantity,
              unit: item.product.unit,
              total: item.product.price * item.quantity,
            })),
          },
        },
        include: {
          items: true,
        },
      })

      // Update product stock
      for (const item of items) {
        await db.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            salesCount: { increment: item.quantity },
          },
        })
      }

      orders.push(order)
    }

    // Clear cart
    await db.cartItem.deleteMany({
      where: { userId: tempUserId },
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
