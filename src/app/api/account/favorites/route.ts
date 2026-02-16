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

// GET - Get user favorites (products or sellers)
export async function GET(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const { searchParams } = new URL(request.url)
    const sellers = searchParams.get('sellers')

    if (sellers === 'true') {
      // Get favorite sellers
      const favoriteSellers = await db.favoriteSeller.findMany({
        where: { userId },
        include: {
          seller: {
            select: {
              id: true,
              farmName: true,
              description: true,
              logo: true,
              region: true,
              rating: true,
              reviewsCount: true,
              salesCount: true,
              verified: true,
              _count: {
                select: { products: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return NextResponse.json({ sellers: favoriteSellers })
    } else {
      // Get favorite products
      const favoriteProducts = await db.favoriteProduct.findMany({
        where: { userId },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              mainImage: true,
              price: true,
              oldPrice: true,
              unit: true,
              stock: true,
              rating: true,
              reviewsCount: true,
              seller: {
                select: {
                  id: true,
                  farmName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return NextResponse.json({ products: favoriteProducts })
    }
  } catch (error) {
    console.error('Error fetching favorites:', error)
    return NextResponse.json(
      { error: 'Failed to fetch favorites' },
      { status: 500 }
    )
  }
}

// POST - Add to favorites
export async function POST(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const { productId, sellerId } = body

    if (productId) {
      // Add product to favorites
      const existing = await db.favoriteProduct.findUnique({
        where: {
          userId_productId: { userId, productId },
        },
      })

      if (existing) {
        return NextResponse.json(existing)
      }

      const favorite = await db.favoriteProduct.create({
        data: { userId, productId },
      })

      return NextResponse.json(favorite)
    }

    if (sellerId) {
      // Add seller to favorites
      const existing = await db.favoriteSeller.findUnique({
        where: {
          userId_sellerId: { userId, sellerId },
        },
      })

      if (existing) {
        return NextResponse.json(existing)
      }

      const favorite = await db.favoriteSeller.create({
        data: { userId, sellerId },
      })

      return NextResponse.json(favorite)
    }

    return NextResponse.json({ error: 'productId or sellerId required' }, { status: 400 })
  } catch (error) {
    console.error('Error adding to favorites:', error)
    return NextResponse.json(
      { error: 'Failed to add to favorites' },
      { status: 500 }
    )
  }
}

// DELETE - Remove from favorites
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const sellerId = searchParams.get('sellerId')

    if (id) {
      // Remove product from favorites
      await db.favoriteProduct.deleteMany({
        where: { id, userId },
      })

      return NextResponse.json({ success: true })
    }

    if (sellerId) {
      // Remove seller from favorites
      await db.favoriteSeller.deleteMany({
        where: { id: sellerId, userId },
      })

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'id or sellerId required' }, { status: 400 })
  } catch (error) {
    console.error('Error removing from favorites:', error)
    return NextResponse.json(
      { error: 'Failed to remove from favorites' },
      { status: 500 }
    )
  }
}
