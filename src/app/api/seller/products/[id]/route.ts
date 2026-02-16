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

// PUT - Update product
export async function PUT(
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

    // Verify product belongs to seller
    const existingProduct = await db.product.findFirst({
      where: { id, sellerId },
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Товар не найден' },
        { status: 404 }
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
      active,
    } = body

    // Validate required fields
    if (!name || !price || !unit || stock === undefined) {
      return NextResponse.json(
        { error: 'Не все обязательные поля заполнены' },
        { status: 400 }
      )
    }

    // Update product
    const product = await db.product.update({
      where: { id },
      data: {
        name,
        description: description || null,
        categoryId: categoryId || null,
        price: parseFloat(price),
        oldPrice: oldPrice ? parseFloat(oldPrice) : null,
        unit,
        weight: weight ? parseFloat(weight) : null,
        stock: parseInt(stock),
        mainImage: mainImage || null,
        featured: featured || false,
        active: active !== undefined ? active : existingProduct.active,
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
      message: 'Товар успешно обновлен',
      product,
    })
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: 'Не удалось обновить товар' },
      { status: 500 }
    )
  }
}

// DELETE - Delete product
export async function DELETE(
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

    // Verify product belongs to seller
    const product = await db.product.findFirst({
      where: { id, sellerId },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Товар не найден' },
        { status: 404 }
      )
    }

    // Delete product
    await db.product.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Товар успешно удален',
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Не удалось удалить товар' },
      { status: 500 }
    )
  }
}
