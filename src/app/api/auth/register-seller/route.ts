import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET - Check if current user is a seller
export async function GET() {
  try {
    const cookieStore = await cookies()
    const tempUserId = cookieStore.get('temp_user_id')?.value

    if (!tempUserId) {
      return NextResponse.json({ isSeller: false, seller: null })
    }

    const user = await db.user.findUnique({
      where: { id: tempUserId },
      include: { seller: true },
    })

    if (!user || !user.seller) {
      return NextResponse.json({ isSeller: false, seller: null })
    }

    return NextResponse.json({
      isSeller: true,
      seller: user.seller,
    })
  } catch (error) {
    console.error('Error checking seller status:', error)
    return NextResponse.json(
      { error: 'Failed to check seller status' },
      { status: 500 }
    )
  }
}

// POST - Register as a seller
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    let tempUserId = cookieStore.get('temp_user_id')?.value

    const body = await request.json()
    const {
      farmName,
      description,
      region,
      address,
      contactPhone,
      contactEmail,
    } = body

    // Validate required fields
    if (!farmName || !contactPhone || !contactEmail) {
      return NextResponse.json(
        { error: 'Не все обязательные поля заполнены' },
        { status: 400 }
      )
    }

    // Get or create user
    let user
    if (tempUserId) {
      user = await db.user.findUnique({
        where: { id: tempUserId },
        include: { seller: true },
      })

      if (user?.seller) {
        return NextResponse.json(
          { error: 'Вы уже зарегистрированы как продавец' },
          { status: 400 }
        )
      }
    }

    if (!user) {
      // Create a new user with seller role
      user = await db.user.create({
        data: {
          email: contactEmail,
          password: 'seller_' + Date.now(),
          name: farmName,
          phone: contactPhone,
          role: 'SELLER',
        },
        include: { seller: true },
      })

      // Set cookie for the new user
      cookieStore.set('temp_user_id', user.id, {
        maxAge: 60 * 60 * 24 * 30, // 30 days
        httpOnly: true,
      })
    } else {
      // Update existing user to seller role
      user = await db.user.update({
        where: { id: user.id },
        data: {
          role: 'SELLER',
          email: contactEmail,
          phone: contactPhone,
          name: farmName,
        },
        include: { seller: true },
      })
    }

    // Create seller profile
    const seller = await db.seller.create({
      data: {
        userId: user.id,
        farmName,
        description,
        region,
        address,
        contactPhone,
        contactEmail,
        status: 'PENDING',
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Заявка отправлена на модерацию',
      seller,
    })
  } catch (error) {
    console.error('Error registering seller:', error)
    return NextResponse.json(
      { error: 'Не удалось зарегистрировать продавца' },
      { status: 500 }
    )
  }
}
