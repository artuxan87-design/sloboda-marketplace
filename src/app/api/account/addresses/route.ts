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

// GET - Get all user addresses
export async function GET() {
  try {
    const userId = await getOrCreateTempUserId()

    const addresses = await db.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json(addresses)
  } catch (error) {
    console.error('Error fetching addresses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch addresses' },
      { status: 500 }
    )
  }
}

// POST - Create new address
export async function POST(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const {
      title,
      fullName,
      phone,
      region,
      city,
      street,
      house,
      apartment,
      postalCode,
      comment,
    } = body

    // Check if this is the first address (make it default)
    const existingAddresses = await db.address.count({
      where: { userId },
    })

    const address = await db.address.create({
      data: {
        userId,
        title: title || 'Дом',
        fullName,
        phone,
        region,
        city,
        street,
        house,
        apartment,
        postalCode,
        comment,
        isDefault: existingAddresses === 0,
      },
    })

    return NextResponse.json(address)
  } catch (error) {
    console.error('Error creating address:', error)
    return NextResponse.json(
      { error: 'Failed to create address' },
      { status: 500 }
    )
  }
}

// PUT - Update address
export async function PUT(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const {
      id,
      title,
      fullName,
      phone,
      region,
      city,
      street,
      house,
      apartment,
      postalCode,
      comment,
      isDefault,
    } = body

    // Verify ownership
    const existingAddress = await db.address.findFirst({
      where: { id, userId },
    })

    if (!existingAddress) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 })
    }

    // If setting as default, unset other defaults
    if (isDefault) {
      await db.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      })
    }

    const updatedAddress = await db.address.update({
      where: { id },
      data: {
        title,
        fullName,
        phone,
        region,
        city,
        street,
        house,
        apartment,
        postalCode,
        comment,
        isDefault,
      },
    })

    return NextResponse.json(updatedAddress)
  } catch (error) {
    console.error('Error updating address:', error)
    return NextResponse.json(
      { error: 'Failed to update address' },
      { status: 500 }
    )
  }
}

// DELETE - Remove address
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Address ID required' }, { status: 400 })
    }

    // Verify ownership
    const address = await db.address.findFirst({
      where: { id, userId },
    })

    if (!address) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 })
    }

    await db.address.delete({
      where: { id },
    })

    // If deleted address was default, make another one default
    if (address.isDefault) {
      const nextAddress = await db.address.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      })

      if (nextAddress) {
        await db.address.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting address:', error)
    return NextResponse.json(
      { error: 'Failed to delete address' },
      { status: 500 }
    )
  }
}
