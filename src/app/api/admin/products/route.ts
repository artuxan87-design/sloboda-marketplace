import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all products for admin
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const active = searchParams.get('active')
    const featured = searchParams.get('featured')

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ]
    }

    if (category) {
      where.categoryId = category
    }

    if (active !== null && active !== '') {
      where.active = active === 'true'
    }

    if (featured !== null && featured !== '') {
      where.featured = featured === 'true'
    }

    const products = await db.product.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            farmName: true,
            status: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

// POST create new product (admin)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const product = await db.product.create({
      data: {
        name: body.name,
        slug: body.slug || body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        description: body.description,
        sellerId: body.sellerId,
        categoryId: body.categoryId || null,
        mainImage: body.mainImage,
        images: body.images ? JSON.stringify(body.images) : null,
        price: parseFloat(body.price),
        oldPrice: body.oldPrice ? parseFloat(body.oldPrice) : null,
        unit: body.unit || 'шт',
        weight: body.weight ? parseFloat(body.weight) : null,
        stock: parseInt(body.stock) || 0,
        active: body.active ?? true,
        featured: body.featured ?? false,
      },
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
