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

// PUT - Update address
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getOrCreateTempUserId()
    const { id } = await params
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
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getOrCreateTempUserId()
    const { id } = await params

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
