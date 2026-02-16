'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  Plus,
  Eye,
  ArrowRight,
  AlertCircle
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface Stats {
  totalSales: number
  totalRevenue: number
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  lowStockProducts: number
  revenueData: { date: string; revenue: number }[]
}

interface RecentOrder {
  id: string
  orderNumber: string
  customerName: string
  total: number
  status: string
  createdAt: string
}

interface LowStockProduct {
  id: string
  name: string
  stock: number
}

export default function SellerDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [sellerStatus, setSellerStatus] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch stats
        const statsRes = await fetch('/api/seller/stats')
        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setStats(statsData)
        } else if (statsRes.status === 403) {
          const errorData = await statsRes.json()
          if (errorData.sellerStatus) {
            setSellerStatus(errorData.sellerStatus)
          }
        }

        // Fetch recent orders
        const ordersRes = await fetch('/api/seller/orders?limit=5')
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json()
          setRecentOrders(ordersData.orders || [])
        }

        // Fetch low stock products
        const productsRes = await fetch('/api/seller/products')
        if (productsRes.ok) {
          const products = await productsRes.json()
          const lowStock = products.filter((p: { stock: number }) => p.stock < 10).slice(0, 5)
          setLowStockProducts(lowStock)
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      CONFIRMED: 'bg-blue-100 text-blue-700',
      SHIPPED: 'bg-purple-100 text-purple-700',
      DELIVERED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-red-100 text-red-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      PENDING: 'Ожидает',
      CONFIRMED: 'Подтвержден',
      SHIPPED: 'Отправлен',
      DELIVERED: 'Доставлен',
      CANCELLED: 'Отменен',
    }
    return texts[status] || status
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 w-24 bg-gray-200 rounded mb-2" />
                  <div className="h-8 w-16 bg-gray-200 rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // Show pending approval message
  if (sellerStatus && sellerStatus !== 'APPROVED') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </div>
            <CardTitle>Аккаунт на модерации</CardTitle>
            <CardDescription>
              {sellerStatus === 'PENDING' 
                ? 'Ваш аккаунт ожидает проверки. Мы уведомим вас, когда он будет одобрен.'
                : 'К сожалению, ваш аккаунт был отклонен. Свяжитесь с поддержкой для уточнения деталей.'}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Дашборд</h1>
          <p className="text-gray-500">Обзор вашего магазина</p>
        </div>
        <Button asChild className="bg-green-600 hover:bg-green-700">
          <Link href="/seller/products">
            <Plus className="h-4 w-4 mr-2" />
            Добавить товар
          </Link>
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Выручка</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalRevenue?.toLocaleString('ru-RU') || 0} ₽
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Продажи</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalSales || 0}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Заказы</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalOrders || 0}
                </p>
                {stats?.pendingOrders ? (
                  <p className="text-xs text-yellow-600 mt-1">
                    {stats.pendingOrders} ожидают обработки
                  </p>
                ) : null}
              </div>
              <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Товары</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalProducts || 0}
                </p>
                {stats?.lowStockProducts ? (
                  <p className="text-xs text-red-600 mt-1">
                    {stats.lowStockProducts} с низким остатком
                  </p>
                ) : null}
              </div>
              <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                <Package className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue chart */}
        <Card>
          <CardHeader>
            <CardTitle>Выручка за последние 7 дней</CardTitle>
            <CardDescription>Динамика продаж</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.revenueData && stats.revenueData.length > 0 ? (
              <div className="h-64 flex items-end gap-2">
                {stats.revenueData.map((item, index) => {
                  const maxRevenue = Math.max(...stats.revenueData.map(d => d.revenue), 1)
                  const height = (item.revenue / maxRevenue) * 100
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div 
                        className="w-full bg-green-500 rounded-t transition-all duration-300 hover:bg-green-600"
                        style={{ height: `${Math.max(height, 4)}%` }}
                        title={`${item.revenue.toLocaleString('ru-RU')} ₽`}
                      />
                      <span className="text-xs text-gray-500">
                        {new Date(item.date).toLocaleDateString('ru-RU', { weekday: 'short' })}
                      </span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-400">
                Нет данных о продажах
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Последние заказы</CardTitle>
              <CardDescription>Новые заказы от покупателей</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/seller/orders">
                Все заказы
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div 
                    key={order.id} 
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <ShoppingCart className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{order.customerName}</p>
                        <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{order.total.toLocaleString('ru-RU')} ₽</p>
                      <Badge className={cn("text-xs", getStatusColor(order.status))}>
                        {getStatusText(order.status)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-gray-400">
                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Заказов пока нет</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Low stock products */}
      {lowStockProducts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-red-600">Товары с низким остатком</CardTitle>
              <CardDescription>Требуется пополнение запасов</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/seller/products">
                Все товары
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lowStockProducts.map((product) => (
                <div 
                  key={product.id} 
                  className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-red-500" />
                    <span className="font-medium text-sm truncate max-w-[150px]">{product.name}</span>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    {product.stock} шт
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle>Быстрые действия</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/seller/products">
                <Plus className="h-5 w-5 mr-3 text-green-600" />
                <div className="text-left">
                  <p className="font-medium">Добавить товар</p>
                  <p className="text-xs text-gray-500">Новый товар в каталог</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/seller/orders">
                <Eye className="h-5 w-5 mr-3 text-blue-600" />
                <div className="text-left">
                  <p className="font-medium">Просмотреть заказы</p>
                  <p className="text-xs text-gray-500">Управление заказами</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/seller/settings">
                <Package className="h-5 w-5 mr-3 text-purple-600" />
                <div className="text-left">
                  <p className="font-medium">Настройки магазина</p>
                  <p className="text-xs text-gray-500">Информация о магазине</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-4" asChild>
              <Link href="/" target="_blank">
                <Eye className="h-5 w-5 mr-3 text-orange-600" />
                <div className="text-left">
                  <p className="font-medium">Мой магазин</p>
                  <p className="text-xs text-gray-500">Просмотр на сайте</p>
                </div>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
