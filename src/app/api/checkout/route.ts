import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Get or create temporary user ID
async function getOrCreateTempUserId(): Promise<string> {
  const cookieStore = await cookies()
  let tempUserId = cookieStore.get('temp_user_id')?.value

  if (!tempUserId) {
    const tempUser = await db.user.create({
      data: {
        email: `temp_${Date.now()}@sloboda.temp`,
        password: 'temp',
        name: 'Временный пользователь',
      },
    })
    tempUserId = tempUser.id
    cookieStore.set('temp_user_id', tempUserId, {
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: true,
    })
  }

  return tempUserId
}

// Generate order number
function generateOrderNumber(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `SLB-${dateStr}-${random}`
}

// Delivery prices
const deliveryPrices: Record<string, number> = {
  courier: 300,
  pickup: 0,
  cdek: 250,
  post: 200,
}

// POST - Create order from cart
export async function POST(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const {
      items,
      addressId,
      deliveryMethod,
      paymentMethod,
      comment,
      customerName,
      customerPhone,
      customerEmail,
    } = body

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in order' }, { status: 400 })
    }

    // Get address if provided
    let address = null
    if (addressId) {
      address = await db.address.findFirst({
        where: { id: addressId, userId },
      })

      if (!address) {
        return NextResponse.json({ error: 'Address not found' }, { status: 404 })
      }
    }

    // Get cart items with product details
    const cartItems = await db.cartItem.findMany({
      where: {
        userId,
        productId: { in: items.map((i: { productId: string }) => i.productId) },
      },
      include: {
        product: {
          include: { seller: true },
        },
      },
    })

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Group items by seller
    const itemsBySeller = new Map<string, typeof cartItems>()

    for (const item of cartItems) {
      const sellerId = item.product.sellerId
      if (!itemsBySeller.has(sellerId)) {
        itemsBySeller.set(sellerId, [])
      }
      itemsBySeller.get(sellerId)!.push(item)
    }

    // Calculate delivery price
    const deliveryPrice = deliveryPrices[deliveryMethod] || 0

    // Create orders for each seller
    const orders = []
    const orderNumber = generateOrderNumber()

    for (const [sellerId, sellerItems] of itemsBySeller) {
      const subtotal = sellerItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      )

      // Delivery price is split among orders (or only for the first one in a simplified version)
      const orderDeliveryPrice = orders.length === 0 ? deliveryPrice : 0

      const order = await db.order.create({
        data: {
          orderNumber: `${orderNumber}-${orders.length + 1}`,
          userId,
          sellerId,
          customerName: customerName || address?.fullName || 'Клиент',
          customerPhone: customerPhone || address?.phone || '',
          customerEmail,
          deliveryAddress: address
            ? `${address.city}, ул. ${address.street}, д. ${address.house}${address.apartment ? `, кв. ${address.apartment}` : ''}`
            : undefined,
          deliveryCity: address?.city,
          deliveryRegion: address?.region,
          deliveryZip: address?.postalCode,
          deliveryMethod,
          deliveryPrice: orderDeliveryPrice,
          comment,
          subtotal,
          total: subtotal + orderDeliveryPrice,
          paymentMethod,
          items: {
            create: sellerItems.map((item) => ({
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
      for (const item of sellerItems) {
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
      where: { userId },
    })

    return NextResponse.json({
      success: true,
      orderNumber,
      orders,
    })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
