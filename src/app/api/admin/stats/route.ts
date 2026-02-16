import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Get total counts
    const [
      totalProducts,
      totalOrders,
      totalSellers,
      pendingSellers,
      totalRevenue,
    ] = await Promise.all([
      db.product.count({ where: { active: true } }),
      db.order.count(),
      db.seller.count({ where: { status: 'APPROVED' } }),
      db.seller.count({ where: { status: 'PENDING' } }),
      db.order.aggregate({
        _sum: { total: true },
        where: { status: { notIn: ['CANCELLED'] } },
      }),
    ])

    // Get recent orders
    const recentOrders = await db.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        seller: {
          select: { farmName: true },
        },
      },
    })

    // Get pending sellers
    const pendingSellersList = await db.seller.findMany({
      where: { status: 'PENDING' },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    })

    // Get orders by status
    const ordersByStatus = await db.order.groupBy({
      by: ['status'],
      _count: { id: true },
    })

    return NextResponse.json({
      stats: {
        totalProducts,
        totalOrders,
        totalSellers,
        pendingSellers,
        totalRevenue: totalRevenue._sum.total || 0,
      },
      recentOrders,
      pendingSellersList,
      ordersByStatus: ordersByStatus.map(item => ({
        status: item.status,
        count: item._count.id,
      })),
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
