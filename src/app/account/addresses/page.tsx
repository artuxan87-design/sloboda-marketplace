'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import {
  MapPin,
  Plus,
  Edit,
  Trash2,
  Home,
  Building,
  Star,
  Check,
  Loader2,
  Phone,
  User,
} from 'lucide-react'

interface Address {
  id: string
  title: string
  fullName: string
  phone: string
  region: string | null
  city: string
  street: string
  house: string
  apartment: string | null
  postalCode: string | null
  comment: string | null
  isDefault: boolean
}

const addressIcons: Record<string, typeof Home> = {
  'Дом': Home,
  'Работа': Building,
  'default': MapPin,
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  
  // Form state
  const [title, setTitle] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [region, setRegion] = useState('')
  const [city, setCity] = useState('')
  const [street, setStreet] = useState('')
  const [house, setHouse] = useState('')
  const [apartment, setApartment] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [comment, setComment] = useState('')

  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/account/addresses')
      if (response.ok) {
        const data = await response.json()
        setAddresses(data)
      }
    } catch (error) {
      console.error('Error fetching addresses:', error)
      toast.error('Не удалось загрузить адреса')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setFullName('')
    setPhone('')
    setRegion('')
    setCity('')
    setStreet('')
    setHouse('')
    setApartment('')
    setPostalCode('')
    setComment('')
    setSelectedAddress(null)
  }

  const openAddDialog = () => {
    resetForm()
    setDialogOpen(true)
  }

  const openEditDialog = (address: Address) => {
    setSelectedAddress(address)
    setTitle(address.title)
    setFullName(address.fullName)
    setPhone(address.phone)
    setRegion(address.region || '')
    setCity(address.city)
    setStreet(address.street)
    setHouse(address.house)
    setApartment(address.apartment || '')
    setPostalCode(address.postalCode || '')
    setComment(address.comment || '')
    setDialogOpen(true)
  }

  const openDeleteDialog = (address: Address) => {
    setSelectedAddress(address)
    setDeleteDialogOpen(true)
  }

  const handleSave = async () => {
    // Validation
    if (!fullName.trim()) {
      toast.error('Введите ФИО получателя')
      return
    }
    if (!phone.trim()) {
      toast.error('Введите телефон')
      return
    }
    if (!city.trim()) {
      toast.error('Введите город')
      return
    }
    if (!street.trim()) {
      toast.error('Введите улицу')
      return
    }
    if (!house.trim()) {
      toast.error('Введите номер дома')
      return
    }

    try {
      setSaving(true)
      const url = '/api/account/addresses'
      const method = selectedAddress ? 'PUT' : 'POST'
      const body = selectedAddress
        ? { id: selectedAddress.id, title, fullName, phone, region, city, street, house, apartment, postalCode, comment }
        : { title: title || 'Дом', fullName, phone, region, city, street, house, apartment, postalCode, comment }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        toast.success(selectedAddress ? 'Адрес обновлен' : 'Адрес добавлен')
        setDialogOpen(false)
        resetForm()
        fetchAddresses()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Не удалось сохранить')
      }
    } catch (error) {
      console.error('Error saving address:', error)
      toast.error('Не удалось сохранить')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedAddress) return

    try {
      const response = await fetch(`/api/account/addresses?id=${selectedAddress.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Адрес удален')
        setDeleteDialogOpen(false)
        setSelectedAddress(null)
        fetchAddresses()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Не удалось удалить')
      }
    } catch (error) {
      console.error('Error deleting address:', error)
      toast.error('Не удалось удалить')
    }
  }

  const handleSetDefault = async (address: Address) => {
    try {
      const response = await fetch('/api/account/addresses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: address.id, isDefault: true }),
      })

      if (response.ok) {
        toast.success('Основной адрес изменен')
        fetchAddresses()
      }
    } catch (error) {
      console.error('Error setting default address:', error)
      toast.error('Не удалось изменить основной адрес')
    }
  }

  const getIcon = (title: string) => {
    return addressIcons[title] || addressIcons.default
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Адреса доставки</h1>
          <p className="text-gray-500 mt-1">Управление адресами для доставки заказов</p>
        </div>
        <Button
          onClick={openAddDialog}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Добавить адрес
        </Button>
      </div>

      {/* Addresses List */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-12 w-12 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center">
            <MapPin className="h-20 w-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Нет сохраненных адресов</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Добавьте адрес доставки для быстрого оформления заказов
            </p>
            <Button
              onClick={openAddDialog}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Добавить адрес
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {addresses.map((address) => {
            const Icon = getIcon(address.title)
            return (
              <Card
                key={address.id}
                className={`border-0 shadow-sm overflow-hidden ${
                  address.isDefault ? 'ring-2 ring-green-500' : ''
                }`}
              >
                {address.isDefault && (
                  <div className="bg-green-500 text-white text-xs font-medium text-center py-1">
                    Основной адрес
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                      address.isDefault ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      <Icon className={`h-6 w-6 ${
                        address.isDefault ? 'text-green-600' : 'text-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{address.title}</h3>
                        {address.isDefault && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                            <Star className="h-3 w-3 mr-1" />
                            По умолчанию
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{address.fullName}</p>
                      <p className="text-sm text-gray-500">
                        {address.city}
                        {address.region && `, ${address.region}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        ул. {address.street}, д. {address.house}
                        {address.apartment && `, кв. ${address.apartment}`}
                      </p>
                      {address.phone && (
                        <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {address.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    {!address.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(address)}
                        className="flex-1"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Сделать основным
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(address)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Изменить
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDeleteDialog(address)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedAddress ? 'Редактировать адрес' : 'Добавить адрес'}
            </DialogTitle>
            <DialogDescription>
              {selectedAddress
                ? 'Измените данные адреса доставки'
                : 'Введите данные нового адреса доставки'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Название</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Дом, Работа и т.д."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 (999) 123-45-67"
                  type="tel"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">ФИО получателя</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Иванов Иван Иванович"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="region">Регион</Label>
                <Input
                  id="region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="Московская область"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Город</Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Москва"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="street">Улица</Label>
                <Input
                  id="street"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Ленина"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="house">Дом</Label>
                <Input
                  id="house"
                  value={house}
                  onChange={(e) => setHouse(e.target.value)}
                  placeholder="123"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="apartment">Квартира</Label>
                <Input
                  id="apartment"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="45"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Индекс</Label>
                <Input
                  id="postalCode"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="123456"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment">Комментарий</Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Дополнительная информация для курьера"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Check className="h-4 w-4 mr-2" />
              )}
              {selectedAddress ? 'Сохранить' : 'Добавить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить адрес?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить адрес &quot;{selectedAddress?.title}&quot;? 
              Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
