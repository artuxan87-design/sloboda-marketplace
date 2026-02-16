import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Get user and seller info from cookie
async function getUserInfo(): Promise<{ userId: string | null; sellerId: string | null }> {
  const cookieStore = await cookies()
  const tempUserId = cookieStore.get('temp_user_id')?.value

  if (!tempUserId) {
    return { userId: null, sellerId: null }
  }

  const user = await db.user.findUnique({
    where: { id: tempUserId },
    include: { seller: true },
  })

  return { 
    userId: user?.id || null, 
    sellerId: user?.seller?.id || null 
  }
}

// GET - Get seller profile
export async function GET() {
  try {
    const { userId, sellerId } = await getUserInfo()

    if (!userId || !sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    const seller = await db.seller.findUnique({
      where: { id: sellerId },
      select: {
        id: true,
        farmName: true,
        description: true,
        region: true,
        address: true,
        contactPhone: true,
        contactEmail: true,
        website: true,
        logo: true,
        banner: true,
        status: true,
        verified: true,
        rating: true,
        reviewsCount: true,
        salesCount: true,
        createdAt: true,
      },
    })

    if (!seller) {
      return NextResponse.json(
        { error: 'Профиль продавца не найден' },
        { status: 404 }
      )
    }

    return NextResponse.json({ seller })
  } catch (error) {
    console.error('Error fetching seller profile:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить профиль' },
      { status: 500 }
    )
  }
}

// PUT - Update seller profile
export async function PUT(request: NextRequest) {
  try {
    const { sellerId } = await getUserInfo()

    if (!sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      farmName,
      description,
      region,
      address,
      contactPhone,
      contactEmail,
      website,
      logo,
      banner,
    } = body

    // Validate required fields
    if (!farmName || farmName.length < 2) {
      return NextResponse.json(
        { error: 'Название должно содержать минимум 2 символа' },
        { status: 400 }
      )
    }

    // Update seller profile
    const seller = await db.seller.update({
      where: { id: sellerId },
      data: {
        farmName,
        description: description || null,
        region: region || null,
        address: address || null,
        contactPhone: contactPhone || null,
        contactEmail: contactEmail || null,
        website: website || null,
        logo: logo || null,
        banner: banner || null,
      },
      select: {
        id: true,
        farmName: true,
        description: true,
        region: true,
        address: true,
        contactPhone: true,
        contactEmail: true,
        website: true,
        logo: true,
        banner: true,
        status: true,
        verified: true,
        rating: true,
        reviewsCount: true,
        salesCount: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ seller })
  } catch (error) {
    console.error('Error updating seller profile:', error)
    return NextResponse.json(
      { error: 'Не удалось обновить профиль' },
      { status: 500 }
    )
  }
}
