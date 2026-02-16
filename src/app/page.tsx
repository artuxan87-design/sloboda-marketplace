'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Header from '@/components/marketplace/Header'
import Footer from '@/components/marketplace/Footer'
import ProductCard from '@/components/marketplace/ProductCard'
import SellerCard from '@/components/marketplace/SellerCard'
import CategoryCard from '@/components/marketplace/CategoryCard'
import SellerRegistrationModal from '@/components/marketplace/SellerRegistrationModal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import {
  Sprout,
  ShoppingCart,
  Users,
  Truck,
  Shield,
  Star,
  ArrowRight,
  Search,
  Filter,
  Grid3X3,
  LayoutGrid,
} from 'lucide-react'

// Types
interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  _count?: {
    products: number
  }
}

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  mainImage: string | null
  price: number
  oldPrice: number | null
  unit: string
  stock: number
  featured: boolean
  rating: number
  reviewsCount: number
  seller: {
    id: string
    farmName: string
    rating: number
    verified: boolean
  }
  category: {
    id: string
    name: string
    slug: string
  } | null
}

interface Seller {
  id: string
  farmName: string
  description: string | null
  logo: string | null
  rating: number
  reviewsCount: number
  salesCount: number
  verified: boolean
  region: string | null
  _count?: {
    products: number
  }
}

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [sellers, setSellers] = useState<Seller[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sellerRegistrationOpen, setSellerRegistrationOpen] = useState(false)

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [categoriesRes, productsRes, sellersRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/products?featured=true&limit=8'),
          fetch('/api/sellers'),
        ])

        if (categoriesRes.ok) {
          const data = await categoriesRes.json()
          setCategories(data)
        }

        if (productsRes.ok) {
          const data = await productsRes.json()
          setProducts(data.products || data)
        }

        if (sellersRes.ok) {
          const data = await sellersRes.json()
          setSellers(data.slice(0, 4)) // Show top 4 sellers
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
        toast.error('Не удалось загрузить данные')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Filter products when category changes
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams()
        if (selectedCategory) {
          params.set('category', selectedCategory)
        }
        if (searchQuery) {
          params.set('search', searchQuery)
        }
        params.set('limit', '12')

        const res = await fetch(`/api/products?${params.toString()}`)
        if (res.ok) {
          const data = await res.json()
          setProducts(data.products || data)
        }
      } catch (error) {
        console.error('Failed to fetch products:', error)
      }
    }

    if (selectedCategory || searchQuery) {
      fetchProducts()
    }
  }, [selectedCategory, searchQuery])

  const stats = [
    { icon: Users, value: '1,200+', label: 'Фермеров' },
    { icon: ShoppingCart, value: '15,000+', label: 'Товаров' },
    { icon: Truck, value: '50,000+', label: 'Доставок' },
    { icon: Star, value: '4.9', label: 'Рейтинг' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-600 via-green-500 to-emerald-500 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="container mx-auto px-4 py-16 lg:py-24 relative">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-4 bg-white/20 hover:bg-white/30 text-white border-0">
              <Sprout className="h-3 w-3 mr-1" />
              Натуральные продукты
            </Badge>

            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Натуральные продукты{' '}
              <span className="text-yellow-300">от фермеров</span>
            </h1>

            <p className="text-lg lg:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Свежие продукты напрямую от производителей без посредников.
              Поддержите местных фермеров и получите лучшее качество.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-green-600 hover:bg-gray-100"
                onClick={() => {
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                <Grid3X3 className="h-5 w-5 mr-2" />
                Смотреть каталог
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
                onClick={() => setSellerRegistrationOpen(true)}
              >
                <Users className="h-5 w-5 mr-2" />
                Стать продавцом
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-4 rounded-xl bg-white/10 backdrop-blur-sm"
              >
                <stat.icon className="h-8 w-8 mx-auto mb-2 text-yellow-300" />
                <div className="text-2xl lg:text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-white/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="#f9fafb"
            />
          </svg>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                Категории товаров
              </h2>
              <p className="text-gray-600 mt-1">
                Выберите категорию для просмотра
              </p>
            </div>
            <Button variant="outline" className="hidden md:flex" asChild>
              <Link href="/catalog">
                Все категории
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-4 w-2/3 mx-auto" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Products Section */}
      <section id="catalog" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                Популярные товары
              </h2>
              <p className="text-gray-600 mt-1">
                Рекомендуемые товары от наших продавцов
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Поиск..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-48"
                />
              </div>

              {/* Category Filter */}
              <Select
                value={selectedCategory || 'all'}
                onValueChange={(value) =>
                  setSelectedCategory(value === 'all' ? null : value)
                }
              >
                <SelectTrigger className="w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Категория" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все категории</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* View Mode */}
              <div className="hidden md:flex items-center border rounded-lg">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  className="rounded-r-none"
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  className="rounded-l-none"
                  onClick={() => setViewMode('list')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <Sprout className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">
                Товары не найдены
              </h3>
              <p className="text-gray-500">
                Попробуйте изменить параметры поиска
              </p>
            </div>
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'
                  : 'space-y-4'
              }
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {products.length > 0 && (
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg" asChild>
                <Link href="/catalog">
                  Показать больше товаров
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gradient-to-b from-green-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
              Почему выбирают нас
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Мы создаём площадку, где фермеры могут продавать свои продукты напрямую покупателям
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-2xl bg-white shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Sprout className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Натуральные продукты
              </h3>
              <p className="text-sm text-gray-600">
                Все товары проходят проверку качества. Мы гарантируем натуральность и свежесть продуктов.
              </p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-white shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <Truck className="h-7 w-7 text-amber-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Быстрая доставка
              </h3>
              <p className="text-sm text-gray-600">
                Доставка напрямую от фермера. Свежие продукты в кратчайшие сроки прямо к вашей двери.
              </p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-white shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-7 w-7 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Безопасные платежи
              </h3>
              <p className="text-sm text-gray-600">
                Все платежи защищены. Деньги переводятся продавцу только после получения заказа.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sellers Section */}
      <section id="sellers" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                Наши продавцы
              </h2>
              <p className="text-gray-600 mt-1">
                Проверенные фермеры и производители
              </p>
            </div>
            <Button variant="outline" className="hidden md:flex" asChild>
              <Link href="/#sellers">
                Все продавцы
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {sellers.map((seller) => (
                <SellerCard key={seller.id} seller={seller} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-emerald-500 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl lg:text-4xl font-bold mb-4">
            Готовы начать продавать?
          </h2>
          <p className="text-white/90 mb-8 max-w-2xl mx-auto">
            Присоединяйтесь к тысячам фермеров, которые уже продают свои продукты на Слобода.
            Регистрация бесплатна и занимает всего несколько минут.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-green-600 hover:bg-gray-100"
              onClick={() => setSellerRegistrationOpen(true)}
            >
              Стать продавцом
            </Button>
            <Link href="/about">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Узнать больше
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      {/* Seller Registration Modal */}
      <SellerRegistrationModal
        open={sellerRegistrationOpen}
        onOpenChange={setSellerRegistrationOpen}
      />
    </div>
  )
}
