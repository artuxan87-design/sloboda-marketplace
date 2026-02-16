import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    
    const page = await db.staticPage.findUnique({
      where: { 
        slug,
        published: true 
      },
    })

    if (!page) {
      return NextResponse.json(
        { error: 'Страница не найдена' },
        { status: 404 }
      )
    }

    return NextResponse.json(page)
  } catch (error) {
    console.error('Error fetching page:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить страницу' },
      { status: 500 }
    )
  }
}
