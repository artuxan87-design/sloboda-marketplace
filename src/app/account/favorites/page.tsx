'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import {
  Heart,
  Package,
  Users,
  ShoppingCart,
  Trash2,
  Star,
  MapPin,
  ExternalLink,
  Loader2,
} from 'lucide-react'
import { cartApi } from '@/components/marketplace/CartContext'

interface FavoriteProduct {
  id: string
  product: {
    id: string
    name: string
    slug: string
    mainImage: string | null
    price: number
    oldPrice: number | null
    unit: string
    stock: number
    rating: number
    reviewsCount: number
    seller: {
      id: string
      farmName: string
    }
  }
}

interface FavoriteSeller {
  id: string
  seller: {
    id: string
    farmName: string
    description: string | null
    logo: string | null
    region: string | null
    rating: number
    reviewsCount: number
    salesCount: number
    verified: boolean
    _count?: {
      products: number
    }
  }
}

export default function FavoritesPage() {
  const [products, setProducts] = useState<FavoriteProduct[]>([])
  const [sellers, setSellers] = useState<FavoriteSeller[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('products')
  const [addingToCart, setAddingToCart] = useState<string | null>(null)

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    try {
      setLoading(true)
      const [productsRes, sellersRes] = await Promise.all([
        fetch('/api/account/favorites'),
        fetch('/api/account/favorites?sellers=true'),
      ])

      if (productsRes.ok) {
        const data = await productsRes.json()
        setProducts(data.products || [])
      }

      if (sellersRes.ok) {
        const data = await sellersRes.json()
        setSellers(data.sellers || [])
      }
    } catch (error) {
      console.error('Error fetching favorites:', error)
      toast.error('Не удалось загрузить избранное')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async (productId: string, favoriteId: string) => {
    try {
      setAddingToCart(favoriteId)
      await cartApi.addToCart(productId, 1)
      toast.success('Товар добавлен в корзину')
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error('Не удалось добавить в корзину')
    } finally {
      setAddingToCart(null)
    }
  }

  const handleRemoveProduct = async (favoriteId: string) => {
    try {
      const response = await fetch(`/api/account/favorites?id=${favoriteId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setProducts(prev => prev.filter(p => p.id !== favoriteId))
        toast.success('Товар удален из избранного')
      }
    } catch (error) {
      console.error('Error removing favorite:', error)
      toast.error('Не удалось удалить')
    }
  }

  const handleRemoveSeller = async (favoriteId: string) => {
    try {
      const response = await fetch(`/api/account/favorites?sellerId=${favoriteId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setSellers(prev => prev.filter(s => s.id !== favoriteId))
        toast.success('Продавец удален из избранного')
      }
    } catch (error) {
      console.error('Error removing favorite seller:', error)
      toast.error('Не удалось удалить')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Избранное</h1>
        <p className="text-gray-500 mt-1">Ваши любимые товары и продавцы</p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-gray-100 p-1">
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Товары
            <Badge variant="secondary" className="ml-1">
              {products.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="sellers" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Продавцы
            <Badge variant="secondary" className="ml-1">
              {sellers.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products" className="mt-6">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <Skeleton className="h-20 w-20 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-6 w-24" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center">
                <Heart className="h-20 w-20 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Нет избранных товаров
                </h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Добавляйте товары в избранное, чтобы не потерять их
                </p>
                <Link href="/">
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    Перейти к покупкам
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((item) => (
                <Card key={item.id} className="border-0 shadow-sm group">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="h-20 w-20 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                        {item.product.mainImage ? (
                          <img
                            src={item.product.mainImage}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/?product=${item.product.id}`}>
                          <h3 className="font-medium text-gray-900 truncate hover:text-green-600 transition-colors">
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {item.product.seller.farmName}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs text-gray-500">
                            {item.product.rating.toFixed(1)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-semibold text-gray-900">
                            {formatPrice(item.product.price)}
                          </span>
                          {item.product.oldPrice && (
                            <span className="text-sm text-gray-400 line-through">
                              {formatPrice(item.product.oldPrice)}
                            </span>
                          )}
                          <span className="text-sm text-gray-400">
                            / {item.product.unit}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-4 border-t">
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(item.product.id, item.id)}
                        disabled={addingToCart === item.id || item.product.stock === 0}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      >
                        {addingToCart === item.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ShoppingCart className="h-4 w-4 mr-1" />
                        )}
                        В корзину
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveProduct(item.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Sellers Tab */}
        <TabsContent value="sellers" className="mt-6">
          {loading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="border-0 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-16 w-16 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sellers.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center">
                <Users className="h-20 w-20 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Нет избранных продавцов
                </h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Подписывайтесь на любимых продавцов, чтобы следить за их товарами
                </p>
                <Link href="/#sellers">
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    Смотреть продавцов
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {sellers.map((item) => (
                <Card key={item.id} className="border-0 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center text-green-700 font-bold text-xl shrink-0">
                        {item.seller.logo ? (
                          <img
                            src={item.seller.logo}
                            alt={item.seller.farmName}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          item.seller.farmName.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">
                            {item.seller.farmName}
                          </h3>
                          {item.seller.verified && (
                            <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Проверен
                            </Badge>
                          )}
                        </div>
                        {item.seller.description && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                            {item.seller.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <span>{item.seller.rating.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{item.seller.region || 'Не указан'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Package className="h-4 w-4" />
                            <span>{item.seller._count?.products || 0} товаров</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-4 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        asChild
                      >
                        <Link href={`/?seller=${item.seller.id}`}>
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Смотреть товары
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveSeller(item.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}
