import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Get or create temporary user ID
async function getOrCreateTempUserId(): Promise<string> {
  const cookieStore = await cookies()
  let tempUserId = cookieStore.get('temp_user_id')?.value

  if (!tempUserId) {
    // Create a temporary user for cart
    const tempUser = await db.user.create({
      data: {
        email: `temp_${Date.now()}@sloboda.temp`,
        password: 'temp',
        name: 'Временный пользователь',
      },
    })
    tempUserId = tempUser.id
    cookieStore.set('temp_user_id', tempUserId, {
      maxAge: 60 * 60 * 24 * 30, // 30 days
      httpOnly: true,
    })
  }

  return tempUserId
}

// GET - Get user profile
export async function GET() {
  try {
    const userId = await getOrCreateTempUserId()

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        createdAt: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

// PUT - Update user profile
export async function PUT(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const { name, email, phone } = body

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await db.user.findFirst({
        where: {
          email,
          NOT: { id: userId },
        },
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Email already in use' },
          { status: 400 }
        )
      }
    }

    const updatedUser = await db.user.update({
      where: { id: userId },
      data: {
        name,
        email,
        phone,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}

// PATCH - Change password
export async function PATCH(request: NextRequest) {
  try {
    const userId = await getOrCreateTempUserId()
    const body = await request.json()
    const { currentPassword, newPassword } = body

    const user = await db.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // For temporary users, just update the password
    // In a real app, you would verify the current password
    if (user.password !== 'temp' && user.password !== currentPassword) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 400 }
      )
    }

    await db.user.update({
      where: { id: userId },
      data: { password: newPassword },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error changing password:', error)
    return NextResponse.json(
      { error: 'Failed to change password' },
      { status: 500 }
    )
  }
}
