"use client"

import { useEffect, useState, useCallback } from "react"
import { Search, Eye, Clock, CheckCircle, XCircle, Truck, Package } from "lucide-react"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"
import { ru } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

interface OrderItem {
  id: string
  productName: string
  quantity: number
  price: number
  unit: string
  productImage: string | null
  total: number
}

interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail: string | null
  deliveryAddress: string | null
  deliveryCity: string | null
  deliveryMethod: string | null
  deliveryPrice: number
  subtotal: number
  discount: number
  total: number
  status: string
  paid: boolean
  paymentMethod: string | null
  comment: string | null
  createdAt: string
  seller: {
    id: string
    farmName: string
    contactPhone?: string
    contactEmail?: string
  }
  items: OrderItem[]
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: { label: "Ожидает", color: "bg-yellow-500", icon: <Clock className="size-3" /> },
  CONFIRMED: { label: "Подтверждён", color: "bg-blue-500", icon: <CheckCircle className="size-3" /> },
  SHIPPED: { label: "Отправлен", color: "bg-purple-500", icon: <Truck className="size-3" /> },
  DELIVERED: { label: "Доставлен", color: "bg-green-500", icon: <Package className="size-3" /> },
  CANCELLED: { label: "Отменён", color: "bg-red-500", icon: <XCircle className="size-3" /> },
}

const statusOptions = [
  { value: "PENDING", label: "Ожидает" },
  { value: "CONFIRMED", label: "Подтверждён" },
  { value: "SHIPPED", label: "Отправлен" },
  { value: "DELIVERED", label: "Доставлен" },
  { value: "CANCELLED", label: "Отменён" },
]

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [newStatus, setNewStatus] = useState("")

  const fetchOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)

      const res = await fetch(`/api/admin/orders?${params}`)
      const data = await res.json()
      setOrders(data)
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      toast.error('Не удалось загрузить заказы')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(price)
  }

  const openViewDialog = async (order: Order) => {
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`)
      const data = await res.json()
      setSelectedOrder(data)
      setNewStatus(data.status)
      setViewDialogOpen(true)
    } catch {
      toast.error('Не удалось загрузить данные заказа')
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return

    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (res.ok) {
        toast.success('Статус заказа обновлён')
        fetchOrders()
        setViewDialogOpen(false)
      }
    } catch {
      toast.error('Ошибка при обновлении статуса')
    }
  }

  const handleTogglePaid = async (order: Order) => {
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paid: !order.paid }),
      })

      if (res.ok) {
        toast.success(order.paid ? 'Оплата отменена' : 'Заказ отмечен как оплаченный')
        fetchOrders()
      }
    } catch {
      toast.error('Ошибка при обновлении')
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Заказы</h2>
          <p className="text-muted-foreground">
            Управление заказами на платформе
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Фильтры</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search" className="sr-only">
                Поиск
              </Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Поиск по номеру или клиенту..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Статус" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Все статусы</SelectItem>
                {statusOptions.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Заказ</TableHead>
                  <TableHead>Клиент</TableHead>
                  <TableHead>Продавец</TableHead>
                  <TableHead className="text-right">Сумма</TableHead>
                  <TableHead className="text-center">Оплата</TableHead>
                  <TableHead className="text-center">Статус</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead className="w-[80px]">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Заказы не найдены
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => {
                    const config = statusConfig[order.status]
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          #{order.orderNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                          </div>
                        </TableCell>
                        <TableCell>{order.seller.farmName}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatPrice(order.total)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={order.paid ? "default" : "secondary"}
                            className={`cursor-pointer ${order.paid ? "bg-green-500 hover:bg-green-600" : ""}`}
                            onClick={() => handleTogglePaid(order)}
                          >
                            {order.paid ? "Оплачен" : "Не оплачен"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={`${config.color} text-white`}>
                            {config.icon}
                            <span className="ml-1">{config.label}</span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(order.createdAt), {
                            addSuffix: true,
                            locale: ru,
                          })}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openViewDialog(order)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Заказ #{selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              Детали заказа и управление статусом
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* Status Management */}
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label>Статус заказа</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleUpdateStatus} className="mt-5">
                  Сохранить
                </Button>
              </div>

              <Separator />

              {/* Customer Info */}
              <div>
                <h4 className="font-semibold mb-2">Информация о клиенте</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Имя</Label>
                    <p>{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Телефон</Label>
                    <p>{selectedOrder.customerPhone}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Email</Label>
                    <p>{selectedOrder.customerEmail || "Не указан"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Способ оплаты</Label>
                    <p>{selectedOrder.paymentMethod || "Не указан"}</p>
                  </div>
                </div>
              </div>

              {/* Delivery Info */}
              {selectedOrder.deliveryAddress && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-semibold mb-2">Доставка</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Способ доставки</Label>
                        <p>{selectedOrder.deliveryMethod || "Не указан"}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Стоимость доставки</Label>
                        <p>{formatPrice(selectedOrder.deliveryPrice)}</p>
                      </div>
                      <div className="col-span-2">
                        <Label className="text-muted-foreground">Адрес</Label>
                        <p>
                          {[
                            selectedOrder.deliveryCity,
                            selectedOrder.deliveryAddress,
                          ].filter(Boolean).join(", ")}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Seller Info */}
              <Separator />
              <div>
                <h4 className="font-semibold mb-2">Продавец</h4>
                <p>{selectedOrder.seller.farmName}</p>
              </div>

              {/* Order Items */}
              <Separator />
              <div>
                <h4 className="font-semibold mb-2">Товары в заказе</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 border rounded"
                    >
                      <div className="flex items-center gap-3">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                            <Package className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.price.toLocaleString('ru-RU')} ₽ × {item.quantity} {item.unit}
                          </p>
                        </div>
                      </div>
                      <p className="font-medium">{formatPrice(item.total)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Подитог</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>Скидка</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                {selectedOrder.deliveryPrice > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Доставка</span>
                    <span>{formatPrice(selectedOrder.deliveryPrice)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold">
                  <span>Итого</span>
                  <span>{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              {/* Comment */}
              {selectedOrder.comment && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-muted-foreground">Комментарий к заказу</Label>
                    <p className="mt-1 text-sm">{selectedOrder.comment}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
