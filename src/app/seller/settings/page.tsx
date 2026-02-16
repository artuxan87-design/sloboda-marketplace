'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { 
  Store, 
  MapPin, 
  Phone, 
  Mail, 
  Globe,
  Loader2,
  Save,
  Truck,
  Image as ImageIcon
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

// Form schema
const shopFormSchema = z.object({
  farmName: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  description: z.string().max(500, 'Описание не должно превышать 500 символов').optional(),
  region: z.string().optional(),
  address: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email('Некорректный email').optional().or(z.literal('')),
  website: z.string().url('Некорректный URL').optional().or(z.literal('')),
  logo: z.string().url('Некорректный URL').optional().or(z.literal('')),
  banner: z.string().url('Некорректный URL').optional().or(z.literal('')),
  deliveryMethods: z.string().optional(),
  deliveryPrice: z.string().optional(),
  minOrderAmount: z.string().optional(),
})

type ShopFormValues = z.infer<typeof shopFormSchema>

interface SellerProfile {
  id: string
  farmName: string
  description: string | null
  region: string | null
  address: string | null
  contactPhone: string | null
  contactEmail: string | null
  website: string | null
  logo: string | null
  banner: string | null
  status: string
  verified: boolean
  rating: number
  reviewsCount: number
  salesCount: number
  createdAt: string
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<SellerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const form = useForm<ShopFormValues>({
    resolver: zodResolver(shopFormSchema),
    defaultValues: {
      farmName: '',
      description: '',
      region: '',
      address: '',
      contactPhone: '',
      contactEmail: '',
      website: '',
      logo: '',
      banner: '',
      deliveryMethods: '',
      deliveryPrice: '',
      minOrderAmount: '',
    },
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/seller/profile')
        if (response.ok) {
          const data = await response.json()
          setProfile(data.seller)
          
          // Set form values
          form.reset({
            farmName: data.seller.farmName || '',
            description: data.seller.description || '',
            region: data.seller.region || '',
            address: data.seller.address || '',
            contactPhone: data.seller.contactPhone || '',
            contactEmail: data.seller.contactEmail || '',
            website: data.seller.website || '',
            logo: data.seller.logo || '',
            banner: data.seller.banner || '',
            deliveryMethods: '',
            deliveryPrice: '',
            minOrderAmount: '',
          })
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [form])

  const onSubmit = async (data: ShopFormValues) => {
    setSaving(true)
    try {
      const response = await fetch('/api/seller/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Ошибка при сохранении')
      }

      const result = await response.json()
      setProfile(result.seller)
      toast.success('Настройки сохранены')
    } catch (error) {
      toast.error('Ошибка при сохранении', {
        description: error instanceof Error ? error.message : 'Попробуйте позже',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Настройки магазина</h1>
        <p className="text-gray-500">Управление информацией о вашем магазине</p>
      </div>

      {/* Status card */}
      {profile && (
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
                  {profile.logo ? (
                    <img 
                      src={profile.logo} 
                      alt={profile.farmName}
                      className="h-16 w-16 object-cover"
                    />
                  ) : (
                    <Store className="h-8 w-8 text-green-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{profile.farmName}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={cn(
                      "text-xs",
                      profile.status === 'APPROVED' 
                        ? "bg-green-100 text-green-700" 
                        : profile.status === 'PENDING'
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    )}>
                      {profile.status === 'APPROVED' 
                        ? 'Одобрен' 
                        : profile.status === 'PENDING'
                        ? 'На модерации'
                        : 'Отклонен'}
                    </Badge>
                    {profile.verified && (
                      <Badge className="text-xs bg-blue-100 text-blue-700">
                        Верифицирован
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div>
                  <p className="font-medium text-gray-900">{profile.rating.toFixed(1)} ⭐</p>
                  <p>{profile.reviewsCount} отзывов</p>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{profile.salesCount}</p>
                  <p>продаж</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5" />
                Основная информация
              </CardTitle>
              <CardDescription>
                Название и описание вашего магазина
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="farmName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Название магазина *</FormLabel>
                    <FormControl>
                      <Input placeholder="Название вашего хозяйства" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Описание</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Расскажите о вашем хозяйстве..."
                        className="resize-none"
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {field.value?.length || 0}/500 символов
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Изображения
              </CardTitle>
              <CardDescription>
                Логотип и баннер магазина
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="logo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Логотип (URL)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/logo.jpg" {...field} />
                      </FormControl>
                      <FormDescription>
                        Квадратное изображение для аватара
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="banner"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Баннер (URL)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/banner.jpg" {...field} />
                      </FormControl>
                      <FormDescription>
                        Широкое изображение для шапки магазина
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Preview */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-2">Превью логотипа</p>
                  <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden mx-auto">
                    {form.watch('logo') ? (
                      <img 
                        src={form.watch('logo')} 
                        alt="Logo preview"
                        className="h-20 w-20 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <Store className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-2">Превью баннера</p>
                  <div className="h-20 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                    {form.watch('banner') ? (
                      <img 
                        src={form.watch('banner')} 
                        alt="Banner preview"
                        className="h-20 w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Местоположение
              </CardTitle>
              <CardDescription>
                Адрес и регион вашего хозяйства
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Регион</FormLabel>
                    <FormControl>
                      <Input placeholder="Например: Московская область" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Адрес</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Полный адрес хозяйства"
                        className="resize-none"
                        rows={2}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Контактная информация
              </CardTitle>
              <CardDescription>
                Способы связи с вашим магазином
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Телефон</FormLabel>
                      <FormControl>
                        <Input placeholder="+7 (999) 123-45-67" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="shop@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Сайт</FormLabel>
                    <FormControl>
                      <Input placeholder="https://your-website.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Delivery */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Настройки доставки
              </CardTitle>
              <CardDescription>
                Информация о доставке заказов
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="deliveryMethods"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Способы доставки</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Опишите способы доставки: самовывоз, курьер, СДЭК..."
                        className="resize-none"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Эта информация будет отображаться покупателям
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="deliveryPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Стоимость доставки (₽)</FormLabel>
                      <FormControl>
                        <Input placeholder="300" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="minOrderAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Минимальная сумма заказа (₽)</FormLabel>
                      <FormControl>
                        <Input placeholder="500" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Save button */}
          <div className="flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => form.reset()}
              disabled={saving}
            >
              Отменить
            </Button>
            <Button 
              type="submit" 
              className="bg-green-600 hover:bg-green-700"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Сохранить изменения
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
