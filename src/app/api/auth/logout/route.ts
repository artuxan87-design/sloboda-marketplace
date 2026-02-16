import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// POST - Logout seller
export async function POST() {
  try {
    const cookieStore = await cookies()
    
    // Delete temp_user_id cookie
    cookieStore.delete('temp_user_id')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error during logout:', error)
    return NextResponse.json(
      { error: 'Ошибка при выходе' },
      { status: 500 }
    )
  }
}
