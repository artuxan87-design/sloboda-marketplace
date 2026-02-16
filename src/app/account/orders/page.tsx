'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Repeat,
  Eye,
  MapPin,
  Phone,
  Mail,
  Calendar,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { cartApi } from '@/components/marketplace/CartContext'

interface OrderItem {
  id: string
  productName: string
  productImage: string | null
  price: number
  quantity: number
  unit: string
  total: number
}

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  subtotal: number
  discount: number
  deliveryPrice: number
  customerName: string
  customerPhone: string
  customerEmail: string | null
  deliveryAddress: string | null
  deliveryCity: string | null
  deliveryMethod: string | null
  comment: string | null
  createdAt: string
  items: OrderItem[]
  seller: {
    id: string
    farmName: string
  }
}

const statusConfig: Record<string, { label: string; color: string; icon: typeof Package; description: string }> = {
  PENDING: { 
    label: 'Ожидает обработки', 
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200', 
    icon: Clock,
    description: 'Ваш заказ получен и ожидает обработки продавцом'
  },
  CONFIRMED: { 
    label: 'Подтвержден', 
    color: 'bg-blue-100 text-blue-700 border-blue-200', 
    icon: CheckCircle,
    description: 'Заказ подтвержден продавцом и готовится к отправке'
  },
  SHIPPED: { 
    label: 'Отправлен', 
    color: 'bg-purple-100 text-purple-700 border-purple-200', 
    icon: Truck,
    description: 'Заказ передан в службу доставки'
  },
  DELIVERED: { 
    label: 'Доставлен', 
    color: 'bg-green-100 text-green-700 border-green-200', 
    icon: CheckCircle,
    description: 'Заказ успешно доставлен'
  },
  CANCELLED: { 
    label: 'Отменен', 
    color: 'bg-red-100 text-red-700 border-red-200', 
    icon: XCircle,
    description: 'Заказ был отменен'
  },
}

const deliveryMethods: Record<string, string> = {
  pickup: 'Самовывоз',
  courier: 'Курьером',
  cdek: 'СДЭК',
  post: 'Почта России',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set())

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/account/orders')
        if (response.ok) {
          const data = await response.json()
          setOrders(data)
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
        toast.error('Не удалось загрузить заказы')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const handleRepeatOrder = async (order: Order) => {
    try {
      for (const item of order.items) {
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

  const toggleOrderExpansion = (orderId: string) => {
    setExpandedOrders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(orderId)) {
        newSet.delete(orderId)
      } else {
        newSet.add(orderId)
      }
      return newSet
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(price)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Мои заказы</h1>
        <p className="text-gray-500 mt-1">История заказов и отслеживание доставки</p>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-14 w-14 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/4" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                  <Skeleton className="h-10 w-28" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center">
            <Package className="h-20 w-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">У вас пока нет заказов</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Начните покупать на нашей платформе и ваши заказы появятся здесь
            </p>
            <Button className="bg-green-600 hover:bg-green-700 text-white">
              Перейти к покупкам
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = statusConfig[order.status] || statusConfig.PENDING
            const StatusIcon = status.icon
            const isExpanded = expandedOrders.has(order.id)

            return (
              <Card key={order.id} className="border-0 shadow-sm overflow-hidden">
                <CardContent className="p-0">
                  {/* Order Header */}
                  <div
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleOrderExpansion(order.id)}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-14 w-14 rounded-xl bg-gray-100 flex items-center justify-center">
                        <Package className="h-7 w-7 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-semibold text-gray-900 text-lg">
                            Заказ #{order.orderNumber}
                          </span>
                          <Badge className={`${status.color} border`}>
                            <StatusIcon className="h-3.5 w-3.5 mr-1" />
                            {status.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {formatDate(order.createdAt)} • {order.seller.farmName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold text-gray-900 text-lg">
                          {formatPrice(order.total)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.items.length} {order.items.length === 1 ? 'товар' : order.items.length < 5 ? 'товара' : 'товаров'}
                        </p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Order Details */}
                  {isExpanded && (
                    <>
                      <Separator />
                      <div className="p-6 bg-gray-50">
                        <div className="grid md:grid-cols-2 gap-6">
                          {/* Order Items */}
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-4">Товары</h4>
                            <div className="space-y-3">
                              {order.items.map((item) => (
                                <div key={item.id} className="flex items-center gap-3">
                                  <div className="h-12 w-12 rounded-lg bg-white border flex items-center justify-center overflow-hidden">
                                    {item.productImage ? (
                                      <img
                                        src={item.productImage}
                                        alt={item.productName}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <Package className="h-6 w-6 text-gray-300" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 truncate">
                                      {item.productName}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                      {item.quantity} {item.unit} × {formatPrice(item.price)}
                                    </p>
                                  </div>
                                  <p className="font-medium text-gray-900">
                                    {formatPrice(item.total)}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {/* Order Summary */}
                            <div className="mt-4 pt-4 border-t space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Товары</span>
                                <span>{formatPrice(order.subtotal)}</span>
                              </div>
                              {order.discount > 0 && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-500">Скидка</span>
                                  <span className="text-green-600">-{formatPrice(order.discount)}</span>
                                </div>
                              )}
                              {order.deliveryPrice > 0 && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-500">Доставка</span>
                                  <span>{formatPrice(order.deliveryPrice)}</span>
                                </div>
                              )}
                              <div className="flex justify-between font-semibold pt-2 border-t">
                                <span>Итого</span>
                                <span>{formatPrice(order.total)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Delivery Info */}
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-4">Доставка</h4>
                            <div className="space-y-3">
                              <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                                  <MapPin className="h-4 w-4 text-green-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-gray-500">Адрес</p>
                                  <p className="text-gray-900">
                                    {order.deliveryAddress || 'Не указан'}
                                    {order.deliveryCity && `, ${order.deliveryCity}`}
                                  </p>
                                </div>
                              </div>

                              {order.deliveryMethod && (
                                <div className="flex items-start gap-3">
                                  <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                                    <Truck className="h-4 w-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500">Способ доставки</p>
                                    <p className="text-gray-900">
                                      {deliveryMethods[order.deliveryMethod] || order.deliveryMethod}
                                    </p>
                                  </div>
                                </div>
                              )}

                              <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                                  <Phone className="h-4 w-4 text-purple-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-gray-500">Телефон</p>
                                  <p className="text-gray-900">{order.customerPhone}</p>
                                </div>
                              </div>

                              {order.customerEmail && (
                                <div className="flex items-start gap-3">
                                  <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                                    <Mail className="h-4 w-4 text-amber-600" />
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500">Email</p>
                                    <p className="text-gray-900">{order.customerEmail}</p>
                                  </div>
                                </div>
                              )}

                              {order.comment && (
                                <div className="flex items-start gap-3">
                                  <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                                    <Package className="h-4 w-4 text-gray-600" />
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500">Комментарий</p>
                                    <p className="text-gray-900">{order.comment}</p>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="mt-6 flex gap-3">
                              <Button
                                variant="outline"
                                className="flex-1"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelectedOrder(order)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                Подробнее
                              </Button>
                              <Button
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRepeatOrder(order)
                                }}
                              >
                                <Repeat className="h-4 w-4 mr-2" />
                                Повторить
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Заказ #{selectedOrder?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              {selectedOrder && formatDate(selectedOrder.createdAt)}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Status Timeline */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <h4 className="font-semibold mb-3">Статус заказа</h4>
                <div className="flex items-center gap-2">
                  {(() => {
                    const status = statusConfig[selectedOrder.status]
                    const StatusIcon = status.icon
                    return (
                      <Badge className={`${status.color} border text-sm py-1.5`}>
                        <StatusIcon className="h-4 w-4 mr-1.5" />
                        {status.label}
                      </Badge>
                    )
                  })()}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {statusConfig[selectedOrder.status]?.description}
                </p>
              </div>

              {/* Items List */}
              <div>
                <h4 className="font-semibold mb-3">Товары</h4>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="h-14 w-14 rounded-lg bg-white border flex items-center justify-center overflow-hidden">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-7 w-7 text-gray-300" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantity} {item.unit} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="font-semibold">{formatPrice(item.total)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
