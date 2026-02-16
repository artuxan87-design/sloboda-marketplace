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

// GET - Get seller's products
export async function GET() {
  try {
    const sellerId = await getSellerId()

    if (!sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    const products = await db.product.findMany({
      where: { sellerId },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Error fetching seller products:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить товары' },
      { status: 500 }
    )
  }
}

// POST - Create a new product
export async function POST(request: NextRequest) {
  try {
    const sellerId = await getSellerId()

    if (!sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    // Check if seller is approved
    const seller = await db.seller.findUnique({
      where: { id: sellerId },
    })

    if (!seller || seller.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Ваш аккаунт ещё не одобрен. Дождитесь модерации.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      name,
      description,
      categoryId,
      price,
      oldPrice,
      unit,
      weight,
      stock,
      mainImage,
      featured,
    } = body

    // Validate required fields
    if (!name || !price || !unit || stock === undefined) {
      return NextResponse.json(
        { error: 'Не все обязательные поля заполнены' },
        { status: 400 }
      )
    }

    // Generate unique slug
    const slug = name
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
      '-' + Date.now().toString(36)

    // Create product
    const product = await db.product.create({
      data: {
        sellerId,
        name,
        slug,
        description,
        categoryId: categoryId || null,
        price: parseFloat(price),
        oldPrice: oldPrice ? parseFloat(oldPrice) : null,
        unit,
        weight: weight ? parseFloat(weight) : null,
        stock: parseInt(stock),
        mainImage: mainImage || null,
        featured: featured || false,
        active: true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Товар успешно добавлен',
      product,
    })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Не удалось создать товар' },
      { status: 500 }
    )
  }
}
