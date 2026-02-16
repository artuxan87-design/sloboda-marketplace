import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET single seller
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const seller = await db.seller.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        products: {
          select: {
            id: true,
            name: true,
            price: true,
            active: true,
            stock: true,
          },
          take: 10,
        },
        _count: {
          select: { products: true, orders: true },
        },
      },
    })

    if (!seller) {
      return NextResponse.json(
        { error: 'Seller not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(seller)
  } catch (error) {
    console.error('Error fetching seller:', error)
    return NextResponse.json(
      { error: 'Failed to fetch seller' },
      { status: 500 }
    )
  }
}

// PUT update seller
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const updateData: Record<string, unknown> = {}

    if (body.status !== undefined) updateData.status = body.status
    if (body.verified !== undefined) updateData.verified = body.verified
    if (body.farmName !== undefined) updateData.farmName = body.farmName
    if (body.description !== undefined) updateData.description = body.description
    if (body.region !== undefined) updateData.region = body.region
    if (body.address !== undefined) updateData.address = body.address
    if (body.contactPhone !== undefined) updateData.contactPhone = body.contactPhone
    if (body.contactEmail !== undefined) updateData.contactEmail = body.contactEmail

    const seller = await db.seller.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(seller)
  } catch (error) {
    console.error('Error updating seller:', error)
    return NextResponse.json(
      { error: 'Failed to update seller' },
      { status: 500 }
    )
  }
}

// DELETE seller
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Delete seller (this will cascade delete products)
    await db.seller.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting seller:', error)
    return NextResponse.json(
      { error: 'Failed to delete seller' },
      { status: 500 }
    )
  }
}
