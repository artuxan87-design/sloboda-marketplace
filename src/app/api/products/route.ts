import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const search = searchParams.get('search')
    const limit = searchParams.get('limit')
    const page = searchParams.get('page')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const sellerId = searchParams.get('seller')

    const where: {
      active: boolean
      featured?: boolean
      categoryId?: string
      sellerId?: string
      price?: { gte?: number; lte?: number }
      OR?: Array<{
        name?: { contains: string; mode: 'insensitive' }
        description?: { contains: string; mode: 'insensitive' }
      }>
    } = {
      active: true,
    }

    if (featured === 'true') {
      where.featured = true
    }

    if (category) {
      where.categoryId = category
    }

    if (sellerId) {
      where.sellerId = sellerId
    }

    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = parseFloat(minPrice)
      if (maxPrice) where.price.lte = parseFloat(maxPrice)
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Get total count for pagination
    const total = await db.product.count({ where })

    // Calculate pagination
    const itemsPerPage = limit ? parseInt(limit) : 12
    const currentPage = page ? parseInt(page) : 1
    const skip = (currentPage - 1) * itemsPerPage

    // Build orderBy
    let orderBy: Record<string, unknown> = {}
    switch (sortBy) {
      case 'price':
        orderBy = { price: sortOrder }
        break
      case 'rating':
        orderBy = { rating: sortOrder }
        break
      case 'name':
        orderBy = { name: sortOrder }
        break
      case 'salesCount':
        orderBy = { salesCount: sortOrder }
        break
      default:
        orderBy = { createdAt: sortOrder }
    }

    const products = await db.product.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            farmName: true,
            rating: true,
            verified: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy,
      skip: limit ? undefined : skip,
      take: limit ? parseInt(limit) : itemsPerPage,
    })

    return NextResponse.json({
      products,
      pagination: {
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages: Math.ceil(total / itemsPerPage),
      },
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}
