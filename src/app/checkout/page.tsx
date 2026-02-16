'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/marketplace/Header'
import Footer from '@/components/marketplace/Footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  ShoppingCart,
  MapPin,
  CreditCard,
  Package,
  Truck,
  CheckCircle,
  ArrowLeft,
  ChevronRight,
  Loader2,
  Plus,
  Edit,
} from 'lucide-react'
import { useCartStore, cartApi, CartItem } from '@/components/marketplace/CartContext'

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
  isDefault: boolean
}

const deliveryMethods = [
  { id: 'courier', name: 'Курьером', price: 300, description: 'Доставка до двери', icon: Truck },
  { id: 'pickup', name: 'Самовывоз', price: 0, description: 'Бесплатно', icon: Package },
  { id: 'cdek', name: 'СДЭК', price: 250, description: 'Доставка в пункт выдачи', icon: Package },
]

const paymentMethods = [
  { id: 'card', name: 'Картой онлайн', icon: CreditCard },
  { id: 'cash', name: 'Наличными при получении', icon: Package },
]

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const totalPrice = useCartStore((state) => state.totalPrice)
  const clearCart = useCartStore((state) => state.clearCart)
  
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState<'cart' | 'delivery' | 'payment' | 'success'>('cart')
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [deliveryMethod, setDeliveryMethod] = useState('courier')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [comment, setComment] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [showAddAddress, setShowAddAddress] = useState(false)
  
  // New address form
  const [newFullName, setNewFullName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newStreet, setNewStreet] = useState('')
  const [newHouse, setNewHouse] = useState('')
  const [newApartment, setNewApartment] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [cartRes, addressesRes] = await Promise.all([
          cartApi.fetchCart(),
          fetch('/api/account/addresses'),
        ])

        if (cartRes) {
          // Cart is synced with store
        }

        if (addressesRes.ok) {
          const data = await addressesRes.json()
          setAddresses(data)
          const defaultAddress = data.find((a: Address) => a.isDefault)
          if (defaultAddress) {
            setSelectedAddressId(defaultAddress.id)
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleAddAddress = async () => {
    if (!newFullName || !newPhone || !newCity || !newStreet || !newHouse) {
      toast.error('Заполните все обязательные поля')
      return
    }

    try {
      const response = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Новый адрес',
          fullName: newFullName,
          phone: newPhone,
          city: newCity,
          street: newStreet,
          house: newHouse,
          apartment: newApartment,
        }),
      })

      if (response.ok) {
        const newAddress = await response.json()
        setAddresses(prev => [...prev, newAddress])
        setSelectedAddressId(newAddress.id)
        setShowAddAddress(false)
        setNewFullName('')
        setNewPhone('')
        setNewCity('')
        setNewStreet('')
        setNewHouse('')
        setNewApartment('')
        toast.success('Адрес добавлен')
      }
    } catch (error) {
      console.error('Error adding address:', error)
      toast.error('Не удалось добавить адрес')
    }
  }

  const handleSubmitOrder = async () => {
    if (items.length === 0) {
      toast.error('Корзина пуста')
      return
    }

    const selectedAddress = addresses.find(a => a.id === selectedAddressId)
    if (!selectedAddress) {
      toast.error('Выберите адрес доставки')
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          addressId: selectedAddressId,
          deliveryMethod,
          paymentMethod,
          comment,
          customerName: selectedAddress.fullName,
          customerPhone: selectedAddress.phone,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setOrderNumber(data.orderNumber)
        clearCart()
        setStep('success')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Не удалось оформить заказ')
      }
    } catch (error) {
      console.error('Error submitting order:', error)
      toast.error('Не удалось оформить заказ')
    } finally {
      setSubmitting(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(price)
  }

  const deliveryPrice = deliveryMethods.find(m => m.id === deliveryMethod)?.price || 0
  const finalTotal = totalPrice + deliveryPrice

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
            <Skeleton className="h-96 rounded-xl" />
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-lg mx-auto border-0 shadow-lg text-center">
            <CardContent className="p-8">
              <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Заказ оформлен!
              </h1>
              <p className="text-gray-500 mb-4">
                Номер вашего заказа: <span className="font-semibold text-gray-900">#{orderNumber}</span>
              </p>
              <p className="text-sm text-gray-500 mb-8">
                Мы отправим подтверждение на вашу электронную почту. 
                Продавец свяжется с вами для уточнения деталей доставки.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/account/orders">
                  <Button variant="outline">
                    <Package className="h-4 w-4 mr-2" />
                    Мои заказы
                  </Button>
                </Link>
                <Link href="/">
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    Продолжить покупки
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-green-600 transition-colors">
            Главная
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900">Оформление заказа</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step indicator */}
            <div className="flex items-center gap-4 mb-6">
              {['cart', 'delivery', 'payment'].map((s, i) => (
                <div
                  key={s}
                  className={`flex items-center ${
                    step === s ? 'text-green-600' : step === 'success' || i < ['cart', 'delivery', 'payment'].indexOf(step) ? 'text-green-600' : 'text-gray-400'
                  }`}
                >
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === s ? 'bg-green-600 text-white' : step === 'success' || i < ['cart', 'delivery', 'payment'].indexOf(step) ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {i + 1}
                  </div>
                  <span className="ml-2 font-medium hidden sm:inline">
                    {s === 'cart' ? 'Корзина' : s === 'delivery' ? 'Доставка' : 'Оплата'}
                  </span>
                  {i < 2 && <ChevronRight className="h-4 w-4 mx-2" />}
                </div>
              ))}
            </div>

            {/* Cart Step */}
            {step === 'cart' && (
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Товары в корзине ({items.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.length === 0 ? (
                    <div className="text-center py-8">
                      <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">Корзина пуста</p>
                      <Link href="/">
                        <Button className="bg-green-600 hover:bg-green-700 text-white">
                          Перейти к покупкам
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="h-16 w-16 rounded-lg bg-white border overflow-hidden shrink-0">
                          {item.product.mainImage ? (
                            <img
                              src={item.product.mainImage}
                              alt={item.product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Package className="h-6 w-6 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">
                            {item.product.name}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {item.product.seller.farmName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {item.quantity} × {formatPrice(item.product.price)} / {item.product.unit}
                          </p>
                        </div>
                        <p className="font-semibold text-gray-900">
                          {formatPrice(item.product.price * item.quantity)}
                        </p>
                      </div>
                    ))
                  )}

                  {items.length > 0 && (
                    <div className="flex justify-end pt-4">
                      <Button
                        onClick={() => setStep('delivery')}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Продолжить
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Delivery Step */}
            {step === 'delivery' && (
              <div className="space-y-6">
                {/* Delivery Method */}
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Способ доставки
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={deliveryMethod} onValueChange={setDeliveryMethod}>
                      <div className="grid sm:grid-cols-3 gap-4">
                        {deliveryMethods.map((method) => (
                          <label
                            key={method.id}
                            className={`flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                              deliveryMethod === method.id
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <RadioGroupItem value={method.id} className="sr-only" />
                            <method.icon className={`h-8 w-8 mb-2 ${
                              deliveryMethod === method.id ? 'text-green-600' : 'text-gray-400'
                            }`} />
                            <span className="font-medium text-gray-900">{method.name}</span>
                            <span className="text-sm text-gray-500">{method.description}</span>
                            <span className={`font-semibold mt-1 ${
                              method.price === 0 ? 'text-green-600' : 'text-gray-900'
                            }`}>
                              {method.price === 0 ? 'Бесплатно' : formatPrice(method.price)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </RadioGroup>
                  </CardContent>
                </Card>

                {/* Delivery Address */}
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Адрес доставки
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {addresses.length === 0 ? (
                      <div className="space-y-4">
                        <p className="text-gray-500">У вас нет сохраненных адресов</p>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>ФИО получателя *</Label>
                            <Input
                              value={newFullName}
                              onChange={(e) => setNewFullName(e.target.value)}
                              placeholder="Иванов Иван Иванович"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Телефон *</Label>
                            <Input
                              value={newPhone}
                              onChange={(e) => setNewPhone(e.target.value)}
                              placeholder="+7 (999) 123-45-67"
                              type="tel"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Город *</Label>
                            <Input
                              value={newCity}
                              onChange={(e) => setNewCity(e.target.value)}
                              placeholder="Москва"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Улица *</Label>
                            <Input
                              value={newStreet}
                              onChange={(e) => setNewStreet(e.target.value)}
                              placeholder="Ленина"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Дом *</Label>
                            <Input
                              value={newHouse}
                              onChange={(e) => setNewHouse(e.target.value)}
                              placeholder="123"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Квартира</Label>
                            <Input
                              value={newApartment}
                              onChange={(e) => setNewApartment(e.target.value)}
                              placeholder="45"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <RadioGroup value={selectedAddressId || ''} onValueChange={setSelectedAddressId}>
                          <div className="space-y-3">
                            {addresses.map((address) => (
                              <label
                                key={address.id}
                                className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                  selectedAddressId === address.id
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                              >
                                <RadioGroupItem value={address.id} className="mt-1" />
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-gray-900">{address.title}</span>
                                    {address.isDefault && (
                                      <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                                        Основной
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600">{address.fullName}</p>
                                  <p className="text-sm text-gray-500">
                                    {address.city}, ул. {address.street}, д. {address.house}
                                    {address.apartment && `, кв. ${address.apartment}`}
                                  </p>
                                  <p className="text-sm text-gray-500">{address.phone}</p>
                                </div>
                              </label>
                            ))}
                          </div>
                        </RadioGroup>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAddAddress(true)}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Добавить адрес
                        </Button>
                      </>
                    )}

                    <div className="space-y-2 pt-4">
                      <Label>Комментарий к заказу</Label>
                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Дополнительная информация для курьера или продавца"
                        rows={2}
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button variant="outline" onClick={() => setStep('cart')}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Назад
                      </Button>
                      <Button
                        onClick={() => setStep('payment')}
                        className="bg-green-600 hover:bg-green-700 text-white flex-1"
                        disabled={addresses.length > 0 && !selectedAddressId}
                      >
                        Продолжить
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Payment Step */}
            {step === 'payment' && (
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Способ оплаты
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {paymentMethods.map((method) => (
                        <label
                          key={method.id}
                          className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            paymentMethod === method.id
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <RadioGroupItem value={method.id} />
                          <method.icon className={`h-6 w-6 ${
                            paymentMethod === method.id ? 'text-green-600' : 'text-gray-400'
                          }`} />
                          <span className="font-medium text-gray-900">{method.name}</span>
                        </label>
                      ))}
                    </div>
                  </RadioGroup>

                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" onClick={() => setStep('delivery')}>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Назад
                    </Button>
                    <Button
                      onClick={handleSubmitOrder}
                      disabled={submitting}
                      className="bg-green-600 hover:bg-green-700 text-white flex-1"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Оформить заказ
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-sm sticky top-24">
              <CardHeader>
                <CardTitle>Итого</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-gray-600">
                  <span>Товары ({items.length})</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Доставка</span>
                  <span className={deliveryPrice === 0 ? 'text-green-600' : ''}>
                    {deliveryPrice === 0 ? 'Бесплатно' : formatPrice(deliveryPrice)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>К оплате</span>
                  <span className="text-green-600">{formatPrice(finalTotal)}</span>
                </div>

                {/* Quick summary */}
                {items.length > 0 && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-gray-500 mb-2">Товары в заказе:</p>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {items.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex items-center gap-2 text-sm">
                          <div className="h-8 w-8 rounded bg-gray-100 overflow-hidden shrink-0">
                            {item.product.mainImage ? (
                              <img
                                src={item.product.mainImage}
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-4 w-4 m-auto text-gray-300" />
                            )}
                          </div>
                          <span className="truncate flex-1 text-gray-600">{item.product.name}</span>
                          <span className="text-gray-500">×{item.quantity}</span>
                        </div>
                      ))}
                      {items.length > 3 && (
                        <p className="text-sm text-gray-400">и ещё {items.length - 3} товаров</p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />

      {/* Add Address Dialog */}
      <Dialog open={showAddAddress} onOpenChange={setShowAddAddress}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Добавить адрес</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>ФИО</Label>
                <Input
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="Иванов Иван Иванович"
                />
              </div>
              <div className="space-y-2">
                <Label>Телефон</Label>
                <Input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+7 (999) 123-45-67"
                  type="tel"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Город</Label>
                <Input
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="Москва"
                />
              </div>
              <div className="space-y-2">
                <Label>Улица</Label>
                <Input
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  placeholder="Ленина"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Дом</Label>
                <Input
                  value={newHouse}
                  onChange={(e) => setNewHouse(e.target.value)}
                  placeholder="123"
                />
              </div>
              <div className="space-y-2">
                <Label>Квартира</Label>
                <Input
                  value={newApartment}
                  onChange={(e) => setNewApartment(e.target.value)}
                  placeholder="45"
                />
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setShowAddAddress(false)}>
              Отмена
            </Button>
            <Button
              onClick={handleAddAddress}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Добавить
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
