"use client"

import { useEffect, useState, useCallback } from "react"
import { Search, Check, X, BadgeCheck, Eye, Trash2, MapPin, Phone, Mail } from "lucide-react"
import { toast } from "sonner"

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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface Seller {
  id: string
  farmName: string
  description: string | null
  region: string | null
  address: string | null
  contactPhone: string | null
  contactEmail: string | null
  status: string
  verified: boolean
  rating: number
  reviewsCount: number
  salesCount: number
  createdAt: string
  user: {
    id: string
    name: string | null
    email: string
    phone: string | null
  }
  _count?: {
    products: number
    orders: number
  }
  products?: Array<{
    id: string
    name: string
    price: number
    active: boolean
    stock: number
  }>
}

const statusConfig: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Ожидает", color: "bg-yellow-500" },
  APPROVED: { label: "Одобрен", color: "bg-green-500" },
  REJECTED: { label: "Отклонён", color: "bg-red-500" },
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null)

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingSellerId, setDeletingSellerId] = useState<string | null>(null)

  const fetchSellers = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)

      const res = await fetch(`/api/admin/sellers?${params}`)
      const data = await res.json()
      setSellers(data)
    } catch (error) {
      console.error('Failed to fetch sellers:', error)
      toast.error('Не удалось загрузить продавцов')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    fetchSellers()
  }, [fetchSellers])

  const handleApprove = async (sellerId: string) => {
    try {
      const res = await fetch(`/api/admin/sellers/${sellerId}/approve`, {
        method: 'POST',
      })
      if (res.ok) {
        toast.success('Продавец одобрен')
        fetchSellers()
      }
    } catch {
      toast.error('Ошибка при одобрении')
    }
  }

  const handleReject = async (sellerId: string) => {
    try {
      const res = await fetch(`/api/admin/sellers/${sellerId}/reject`, {
        method: 'POST',
      })
      if (res.ok) {
        toast.success('Продавец отклонён')
        fetchSellers()
      }
    } catch {
      toast.error('Ошибка при отклонении')
    }
  }

  const handleVerify = async (sellerId: string) => {
    try {
      const res = await fetch(`/api/admin/sellers/${sellerId}/verify`, {
        method: 'POST',
      })
      if (res.ok) {
        toast.success('Статус верификации изменён')
        fetchSellers()
      }
    } catch {
      toast.error('Ошибка при верификации')
    }
  }

  const handleDelete = async () => {
    if (!deletingSellerId) return

    try {
      const res = await fetch(`/api/admin/sellers/${deletingSellerId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success('Продавец удалён')
        fetchSellers()
        setDeleteDialogOpen(false)
        setDeletingSellerId(null)
      }
    } catch {
      toast.error('Ошибка при удалении')
    }
  }

  const openViewDialog = async (seller: Seller) => {
    try {
      const res = await fetch(`/api/admin/sellers/${seller.id}`)
      const data = await res.json()
      setSelectedSeller(data)
      setViewDialogOpen(true)
    } catch {
      toast.error('Не удалось загрузить данные продавца')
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
          <h2 className="text-2xl font-bold tracking-tight">Продавцы</h2>
          <p className="text-muted-foreground">
            Управление продавцами и модерация заявок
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
                  placeholder="Поиск по названию или email..."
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
                <SelectItem value="PENDING">Ожидают модерации</SelectItem>
                <SelectItem value="APPROVED">Одобренные</SelectItem>
                <SelectItem value="REJECTED">Отклонённые</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Sellers Table */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Хозяйство</TableHead>
                  <TableHead>Контакты</TableHead>
                  <TableHead>Регион</TableHead>
                  <TableHead className="text-center">Товаров</TableHead>
                  <TableHead className="text-center">Заказов</TableHead>
                  <TableHead className="text-center">Рейтинг</TableHead>
                  <TableHead className="text-center">Статус</TableHead>
                  <TableHead className="text-center">Верификация</TableHead>
                  <TableHead className="w-[150px]">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      Продавцы не найдены
                    </TableCell>
                  </TableRow>
                ) : (
                  sellers.map((seller) => {
                    const config = statusConfig[seller.status]
                    return (
                      <TableRow key={seller.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback className="bg-green-600 text-white">
                                {seller.farmName.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{seller.farmName}</p>
                              <p className="text-xs text-muted-foreground">
                                {seller.user.name || seller.user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {seller.contactPhone && (
                              <p className="text-sm flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {seller.contactPhone}
                              </p>
                            )}
                            <p className="text-sm flex items-center gap-1 text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              {seller.user.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {seller.region || "Не указан"}
                          </p>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium">{seller._count?.products || 0}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium">{seller._count?.orders || 0}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          {seller.rating > 0 ? (
                            <span className="font-medium">{seller.rating.toFixed(1)}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={`${config.color} text-white`}>
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleVerify(seller.id)}
                            title={seller.verified ? "Снять верификацию" : "Верифицировать"}
                          >
                            <BadgeCheck
                              className={`h-5 w-5 ${
                                seller.verified ? "text-green-500" : "text-muted-foreground"
                              }`}
                            />
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openViewDialog(seller)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {seller.status === 'PENDING' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleApprove(seller.id)}
                                  title="Одобрить"
                                >
                                  <Check className="h-4 w-4 text-green-500" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleReject(seller.id)}
                                  title="Отклонить"
                                >
                                  <X className="h-4 w-4 text-red-500" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setDeletingSellerId(seller.id)
                                setDeleteDialogOpen(true)
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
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
            <DialogTitle>Информация о продавце</DialogTitle>
          </DialogHeader>
          {selectedSeller && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-green-600 text-white text-xl">
                    {selectedSeller.farmName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedSeller.farmName}</h3>
                  <div className="flex items-center gap-2">
                    <Badge className={`${statusConfig[selectedSeller.status].color} text-white`}>
                      {statusConfig[selectedSeller.status].label}
                    </Badge>
                    {selectedSeller.verified && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <BadgeCheck className="h-3 w-3 mr-1" />
                        Верифицирован
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Описание</Label>
                  <p className="text-sm mt-1">{selectedSeller.description || "Не указано"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Адрес</Label>
                  <p className="text-sm mt-1">{selectedSeller.address || "Не указан"}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-muted-foreground">Регион</Label>
                  <p className="text-sm mt-1">{selectedSeller.region || "Не указан"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Телефон</Label>
                  <p className="text-sm mt-1">{selectedSeller.contactPhone || "Не указан"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="text-sm mt-1">{selectedSeller.contactEmail || selectedSeller.user.email}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{selectedSeller._count?.products || 0}</p>
                  <p className="text-sm text-muted-foreground">Товаров</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{selectedSeller._count?.orders || 0}</p>
                  <p className="text-sm text-muted-foreground">Заказов</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{selectedSeller.salesCount}</p>
                  <p className="text-sm text-muted-foreground">Продаж</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{selectedSeller.rating.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">Рейтинг</p>
                </div>
              </div>

              {selectedSeller.products && selectedSeller.products.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-muted-foreground">Последние товары</Label>
                    <div className="mt-2 space-y-2">
                      {selectedSeller.products.slice(0, 5).map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between p-2 border rounded"
                        >
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {product.price.toLocaleString('ru-RU')} ₽
                            </p>
                          </div>
                          <Badge variant={product.active ? "default" : "secondary"}>
                            {product.active ? "Активен" : "Неактивен"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить продавца?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Продавец и все его товары будут безвозвратно удалены.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
