import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Get seller ID from cookie
async function getSellerId(): Promise<{ sellerId: string | null; sellerStatus: string | null }> {
  const cookieStore = await cookies()
  const tempUserId = cookieStore.get('temp_user_id')?.value

  if (!tempUserId) {
    return { sellerId: null, sellerStatus: null }
  }

  const user = await db.user.findUnique({
    where: { id: tempUserId },
    include: { seller: true },
  })

  return { 
    sellerId: user?.seller?.id || null, 
    sellerStatus: user?.seller?.status || null 
  }
}

// GET - Get seller statistics
export async function GET() {
  try {
    const { sellerId, sellerStatus } = await getSellerId()

    if (!sellerId) {
      return NextResponse.json(
        { error: 'Вы не являетесь продавцом' },
        { status: 403 }
      )
    }

    if (sellerStatus !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Ваш аккаунт ещё не одобрен', sellerStatus },
        { status: 403 }
      )
    }

    // Get total products count
    const totalProducts = await db.product.count({
      where: { sellerId },
    })

    // Get low stock products count
    const lowStockProducts = await db.product.count({
      where: { 
        sellerId,
        stock: { lt: 10, gt: 0 }
      },
    })

    // Get orders statistics
    const orders = await db.order.findMany({
      where: { sellerId },
      select: {
        total: true,
        status: true,
        createdAt: true,
      },
    })

    const totalOrders = orders.length
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length
    const totalSales = orders.filter(o => o.status === 'DELIVERED').length
    const totalRevenue = orders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum, o) => sum + o.total, 0)

    // Get revenue data for last 7 days
    const today = new Date()
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const deliveredOrders = await db.order.findMany({
      where: {
        sellerId,
        status: 'DELIVERED',
        createdAt: { gte: sevenDaysAgo },
      },
      select: {
        total: true,
        createdAt: true,
      },
    })

    // Group by date
    const revenueByDate: Record<string, number> = {}
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      revenueByDate[dateStr] = 0
    }

    deliveredOrders.forEach(order => {
      const dateStr = order.createdAt.toISOString().split('T')[0]
      if (revenueByDate[dateStr] !== undefined) {
        revenueByDate[dateStr] += order.total
      }
    })

    const revenueData = Object.entries(revenueByDate).map(([date, revenue]) => ({
      date,
      revenue,
    }))

    return NextResponse.json({
      totalProducts,
      lowStockProducts,
      totalOrders,
      pendingOrders,
      totalSales,
      totalRevenue,
      revenueData,
    })
  } catch (error) {
    console.error('Error fetching seller stats:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить статистику' },
      { status: 500 }
    )
  }
}
