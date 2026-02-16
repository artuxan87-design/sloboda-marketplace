"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  AlertCircle,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDistanceToNow } from "date-fns"
import { ru } from "date-fns/locale"

interface Stats {
  totalProducts: number
  totalOrders: number
  totalSellers: number
  pendingSellers: number
  totalRevenue: number
}

interface RecentOrder {
  id: string
  orderNumber: string
  customerName: string
  total: number
  status: string
  createdAt: string
  seller: { farmName: string }
}

interface PendingSeller {
  id: string
  farmName: string
  region: string | null
  createdAt: string
  user: { name: string | null; email: string }
}

interface OrderStatusCount {
  status: string
  count: number
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: { label: "Ожидает", color: "bg-yellow-500", icon: <Clock className="size-3" /> },
  CONFIRMED: { label: "Подтверждён", color: "bg-blue-500", icon: <CheckCircle className="size-3" /> },
  SHIPPED: { label: "Отправлен", color: "bg-purple-500", icon: <Truck className="size-3" /> },
  DELIVERED: { label: "Доставлен", color: "bg-green-500", icon: <CheckCircle className="size-3" /> },
  CANCELLED: { label: "Отменён", color: "bg-red-500", icon: <XCircle className="size-3" /> },
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [pendingSellers, setPendingSellers] = useState<PendingSeller[]>([])
  const [ordersByStatus, setOrdersByStatus] = useState<OrderStatusCount[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/admin/stats')
        const data = await res.json()
        setStats(data.stats)
        setRecentOrders(data.recentOrders)
        setPendingSellers(data.pendingSellersList)
        setOrdersByStatus(data.ordersByStatus)
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(price)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Дашборд</h2>
        <p className="text-muted-foreground">
          Обзор основных показателей платформы
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Товары</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
            <p className="text-xs text-muted-foreground">
              активных товаров
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Заказы</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalOrders || 0}</div>
            <p className="text-xs text-muted-foreground">
              всего заказов
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Продавцы</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalSellers || 0}</div>
            <p className="text-xs text-muted-foreground">
              одобренных продавцов
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Выручка</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(stats?.totalRevenue || 0)}</div>
            <p className="text-xs text-muted-foreground">
              общая выручка
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Orders by Status */}
      <Card>
        <CardHeader>
          <CardTitle>Заказы по статусам</CardTitle>
          <CardDescription>Распределение заказов по текущим статусам</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {ordersByStatus.map((item) => {
              const config = statusConfig[item.status]
              return (
                <div key={item.status} className="flex items-center gap-2">
                  <Badge variant="secondary" className={`${config?.color} text-white`}>
                    {config?.icon}
                    <span className="ml-1">{config?.label}</span>
                  </Badge>
                  <span className="text-2xl font-bold">{item.count}</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Последние заказы</CardTitle>
              <CardDescription>5 последних заказов на платформе</CardDescription>
            </div>
            <Link href="/admin/orders">
              <Button variant="outline" size="sm">Все заказы</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">Нет заказов</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Заказ</TableHead>
                    <TableHead>Клиент</TableHead>
                    <TableHead>Сумма</TableHead>
                    <TableHead>Статус</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => {
                    const config = statusConfig[order.status]
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell>{order.customerName}</TableCell>
                        <TableCell>{formatPrice(order.total)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`${config?.color} text-white`}>
                            {config?.label}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Pending Sellers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Ожидают модерации</CardTitle>
              <CardDescription>Продавцы, требующие проверки</CardDescription>
            </div>
            <Link href="/admin/sellers">
              <Button variant="outline" size="sm">Все продавцы</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pendingSellers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="size-12 mx-auto mb-2 text-green-500" />
                <p>Нет продавцов на модерации</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingSellers.map((seller) => (
                  <div key={seller.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{seller.farmName}</p>
                      <p className="text-sm text-muted-foreground">
                        {seller.user.name || seller.user.email}
                        {seller.region && ` • ${seller.region}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(seller.createdAt), {
                          addSuffix: true,
                          locale: ru,
                        })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/admin/sellers?id=${seller.id}`}>
                        <Button size="sm">Проверить</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
