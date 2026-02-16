import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Get or create temporary user ID
async function getOrCreateTempUserId(): Promise<string> {
  const cookieStore = await cookies()
  let tempUserId = cookieStore.get('temp_user_id')?.value

  if (!tempUserId) {
    // Create a temporary user for cart
    const tempUser = await db.user.create({
      data: {
        email: `temp_${Date.now()}@sloboda.temp`,
        password: 'temp',
        name: 'Временный пользователь',
      },
    })
    tempUserId = tempUser.id
    cookieStore.set('temp_user_id', tempUserId, {
      maxAge: 60 * 60 * 24 * 30, // 30 days
      httpOnly: true,
    })
  }

  return tempUserId
}

// GET - Get cart items
export async function GET() {
  try {
    const userId = await getOrCreateTempUserId()

    const cartItems = await db.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            seller: {
              select: {
                id: true,
                farmName: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json(cartItems)
  } catch (error) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    )
  }
}

// POST - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const { productId, quantity = 1 } = body

    // Check if product exists and has stock
    const product = await db.product.findUnique({
      where: { id: productId },
    })

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    if (product.stock < quantity) {
      return NextResponse.json(
        { error: 'Not enough stock' },
        { status: 400 }
      )
    }

    // Check if item already in cart
    const existingItem = await db.cartItem.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    })

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity
      if (product.stock < newQuantity) {
        return NextResponse.json(
          { error: 'Not enough stock' },
          { status: 400 }
        )
      }

      const updatedItem = await db.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
        include: { product: true },
      })

      return NextResponse.json(updatedItem)
    }

    // Create new cart item
    const cartItem = await db.cartItem.create({
      data: {
        userId,
        productId,
        quantity,
      },
      include: { product: true },
    })

    return NextResponse.json(cartItem)
  } catch (error) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { error: 'Failed to add to cart' },
      { status: 500 }
    )
  }
}

// DELETE - Remove item from cart or clear cart
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (productId) {
      // Remove specific item
      await db.cartItem.delete({
        where: {
          userId_productId: {
            userId,
            productId,
          },
        },
      })
    } else {
      // Clear entire cart
      await db.cartItem.deleteMany({
        where: { userId },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing from cart:', error)
    return NextResponse.json(
      { error: 'Failed to remove from cart' },
      { status: 500 }
    )
  }
}

// PUT - Update cart item quantity
export async function PUT(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const { productId, quantity } = body

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await db.cartItem.delete({
        where: {
          userId_productId: {
            userId,
            productId,
          },
        },
      })
      return NextResponse.json({ success: true })
    }

    // Check stock
    const product = await db.product.findUnique({
      where: { id: productId },
    })

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    if (product.stock < quantity) {
      return NextResponse.json(
        { error: 'Not enough stock' },
        { status: 400 }
      )
    }

    const updatedItem = await db.cartItem.update({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      data: { quantity },
      include: { product: true },
    })

    return NextResponse.json(updatedItem)
  } catch (error) {
    console.error('Error updating cart:', error)
    return NextResponse.json(
      { error: 'Failed to update cart' },
      { status: 500 }
    )
  }
}
