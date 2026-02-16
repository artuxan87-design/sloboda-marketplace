'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  Package,
  ShoppingBag,
  Heart,
  MapPin,
  ArrowRight,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Repeat,
  Star,
} from 'lucide-react'
import { cartApi } from '@/components/marketplace/CartContext'

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  createdAt: string
  items: {
    id: string
    productName: string
    productImage: string | null
    price: number
    quantity: number
    unit: string
  }[]
  seller: {
    id: string
    farmName: string
  }
}

interface FavoriteSeller {
  id: string
  seller: {
    id: string
    farmName: string
    logo: string | null
    rating: number
    region: string | null
    _count?: {
      products: number
    }
  }
}

const statusConfig: Record<string, { label: string; color: string; icon: typeof Package }> = {
  PENDING: { label: 'Ожидает', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  CONFIRMED: { label: 'Подтвержден', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  SHIPPED: { label: 'Отправлен', color: 'bg-purple-100 text-purple-700', icon: Truck },
  DELIVERED: { label: 'Доставлен', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  CANCELLED: { label: 'Отменен', color: 'bg-red-100 text-red-700', icon: XCircle },
}

export default function AccountDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [favoriteSellers, setFavoriteSellers] = useState<FavoriteSeller[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [ordersRes, favoritesRes] = await Promise.all([
          fetch('/api/account/orders'),
          fetch('/api/account/favorites?sellers=true'),
        ])

        if (ordersRes.ok) {
          const data = await ordersRes.json()
          setOrders(data.slice(0, 5)) // Show last 5 orders
        }

        if (favoritesRes.ok) {
          const data = await favoritesRes.json()
          setFavoriteSellers(data.sellers?.slice(0, 4) || [])
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('Не удалось загрузить данные')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleQuickReorder = async (order: Order) => {
    try {
      for (const item of order.items) {
        // Find product by name (simplified)
        const response = await fetch(`/api/products?search=${encodeURIComponent(item.productName)}&limit=1`)
        if (response.ok) {
          const products = await response.json()
          if (products.length > 0) {
            await cartApi.addToCart(products[0].id, item.quantity)
          }
        }
      }
      toast.success('Товары добавлены в корзину')
    } catch (error) {
      console.error('Error reordering:', error)
      toast.error('Не удалось добавить товары')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(price)
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Личный кабинет</h1>
        <p className="text-gray-500 mt-1">Управляйте своими заказами и настройками</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
                <p className="text-sm text-gray-500">Заказов</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {orders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED' || o.status === 'SHIPPED').length}
                </p>
                <p className="text-sm text-gray-500">В процессе</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-red-100 flex items-center justify-center">
                <Heart className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{favoriteSellers.length}</p>
                <p className="text-sm text-gray-500">Избранное</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <MapPin className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-500">Адресов</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-semibold">Последние заказы</CardTitle>
          <Link href="/account/orders">
            <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
              Все заказы
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Нет заказов</h3>
              <p className="text-gray-500 mb-4">Начните покупать на нашей платформе</p>
              <Link href="/">
                <Button className="bg-green-600 hover:bg-green-700 text-white">
                  Перейти к покупкам
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusConfig[order.status] || statusConfig.PENDING
                const StatusIcon = status.icon
                return (
                  <div
                    key={order.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                        <Package className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">
                            #{order.orderNumber}
                          </span>
                          <Badge className={status.color}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {status.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {formatDate(order.createdAt)} • {order.items.length} товаров
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-gray-900">
                        {formatPrice(order.total)}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickReorder(order)}
                        className="shrink-0"
                      >
                        <Repeat className="h-4 w-4 mr-1" />
                        Повторить
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Favorite Sellers */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-semibold">Любимые продавцы</CardTitle>
          <Link href="/account/favorites">
            <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
              Все избранное
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : favoriteSellers.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Добавьте продавцов в избранное</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {favoriteSellers.map((fav) => (
                <div
                  key={fav.id}
                  className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-semibold">
                      {fav.seller.farmName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {fav.seller.farmName}
                      </p>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                        {fav.seller.rating.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
