import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all settings
export async function GET() {
  try {
    const settings = await db.siteSettings.findMany({
      orderBy: { key: 'asc' },
    })

    // Convert to object
    const settingsMap: Record<string, string> = {}
    settings.forEach((s) => {
      settingsMap[s.key] = s.value
    })

    return NextResponse.json(settingsMap)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// PUT update settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()

    // Update each setting
    const updates = Object.entries(body).map(([key, value]) =>
      db.siteSettings.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    )

    await Promise.all(updates)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
