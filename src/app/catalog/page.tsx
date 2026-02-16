'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/marketplace/Header'
import Footer from '@/components/marketplace/Footer'
import ProductCard from '@/components/marketplace/ProductCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import {
  Search,
  Filter,
  Grid3X3,
  LayoutGrid,
  ChevronDown,
  X,
  Package,
  SlidersHorizontal,
  Star,
} from 'lucide-react'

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

interface PaginationData {
  total: number
  page: number
  limit: number
  totalPages: number
}

const sortOptions = [
  { value: 'createdAt-desc', label: 'Сначала новые' },
  { value: 'price-asc', label: 'Цена: по возрастанию' },
  { value: 'price-desc', label: 'Цена: по убыванию' },
  { value: 'rating-desc', label: 'По рейтингу' },
  { value: 'name-asc', label: 'По названию (А-Я)' },
  { value: 'name-desc', label: 'По названию (Я-А)' },
  { value: 'salesCount-desc', label: 'По популярности' },
]

export default function CatalogPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    searchParams.get('category')
  )
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [priceRange, setPriceRange] = useState([0, 10000])
  const [minPrice, setMinPrice] = useState<number | null>(null)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [inStock, setInStock] = useState(false)
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get('page') || '1')
  )

  // Mobile filter sheet
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data)
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }

    fetchCategories()
  }, [])

  // Fetch products with filters
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      if (selectedCategory) params.set('category', selectedCategory)
      if (searchQuery) params.set('search', searchQuery)
      if (minPrice !== null) params.set('minPrice', minPrice.toString())
      if (maxPrice !== null) params.set('maxPrice', maxPrice.toString())
      if (sortBy) params.set('sortBy', sortBy)
      if (sortOrder) params.set('sortOrder', sortOrder)
      if (currentPage > 1) params.set('page', currentPage.toString())
      if (featuredOnly) params.set('featured', 'true')

      const response = await fetch(`/api/products?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
      toast.error('Не удалось загрузить товары')
    } finally {
      setLoading(false)
    }
  }, [selectedCategory, searchQuery, minPrice, maxPrice, sortBy, sortOrder, currentPage, featuredOnly])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Update URL with filters
  const updateUrl = useCallback(() => {
    const params = new URLSearchParams()
    if (selectedCategory) params.set('category', selectedCategory)
    if (searchQuery) params.set('search', searchQuery)
    if (currentPage > 1) params.set('page', currentPage.toString())

    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname
    router.replace(newUrl, { scroll: false })
  }, [selectedCategory, searchQuery, currentPage, router])

  useEffect(() => {
    updateUrl()
  }, [updateUrl])

  // Handle sort change
  const handleSortChange = (value: string) => {
    const [field, order] = value.split('-')
    setSortBy(field)
    setSortOrder(order)
    setCurrentPage(1)
  }

  // Handle category change
  const handleCategoryChange = (categoryId: string | null) => {
    setSelectedCategory(categoryId)
    setCurrentPage(1)
  }

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchProducts()
  }

  // Apply price filter
  const applyPriceFilter = () => {
    setMinPrice(priceRange[0])
    setMaxPrice(priceRange[1])
    setCurrentPage(1)
  }

  // Clear all filters
  const clearFilters = () => {
    setSelectedCategory(null)
    setSearchQuery('')
    setMinPrice(null)
    setMaxPrice(null)
    setPriceRange([0, 10000])
    setSortBy('createdAt')
    setSortOrder('desc')
    setInStock(false)
    setFeaturedOnly(false)
    setCurrentPage(1)
  }

  // Check if filters are active
  const hasActiveFilters =
    selectedCategory ||
    searchQuery ||
    minPrice !== null ||
    maxPrice !== null ||
    featuredOnly

  // Filter sidebar content
  const FilterContent = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <Label className="text-base font-semibold mb-2 block">Поиск</Label>
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="search"
            placeholder="Название товара..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </form>
      </div>

      <Separator />

      {/* Categories */}
      <div>
        <Label className="text-base font-semibold mb-3 block">Категории</Label>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          <button
            onClick={() => handleCategoryChange(null)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              !selectedCategory
                ? 'bg-green-100 text-green-700 font-medium'
                : 'hover:bg-gray-100'
            }`}
          >
            Все категории
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
                selectedCategory === category.id
                  ? 'bg-green-100 text-green-700 font-medium'
                  : 'hover:bg-gray-100'
              }`}
            >
              <span>{category.name}</span>
              {category._count && (
                <Badge variant="secondary" className="text-xs">
                  {category._count.products}
                </Badge>
              )}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <Label className="text-base font-semibold mb-3 block">Цена</Label>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as number[])}
            max={10000}
            min={0}
            step={100}
            className="mb-4"
          />
          <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
            <span>{priceRange[0].toLocaleString('ru-RU')} ₽</span>
            <span>{priceRange[1].toLocaleString('ru-RU')} ₽</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={applyPriceFilter}
          >
            Применить
          </Button>
        </div>
      </div>

      <Separator />

      {/* Additional Filters */}
      <div>
        <Label className="text-base font-semibold mb-3 block">Дополнительно</Label>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="inStock"
              checked={inStock}
              onCheckedChange={(checked) => setInStock(checked as boolean)}
            />
            <Label htmlFor="inStock" className="font-normal cursor-pointer">
              Только в наличии
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="featured"
              checked={featuredOnly}
              onCheckedChange={(checked) => setFeaturedOnly(checked as boolean)}
            />
            <Label htmlFor="featured" className="font-normal cursor-pointer">
              Только хиты продаж
            </Label>
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          className="w-full"
          onClick={clearFilters}
        >
          <X className="h-4 w-4 mr-2" />
          Сбросить фильтры
        </Button>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-green-600">
              Главная
            </Link>
            <span>/</span>
            <span className="text-gray-900">Каталог</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                Каталог товаров
              </h1>
              <p className="text-gray-600 mt-1">
                {pagination.total} товаров найдено
              </p>
            </div>

            {/* Desktop Filters Toggle */}
            <div className="flex items-center gap-3">
              {/* Mobile Filter Button */}
              <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="outline">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Фильтры
                    {hasActiveFilters && (
                      <Badge className="ml-2 bg-green-500 text-white">
                        {[selectedCategory, searchQuery, minPrice, maxPrice, featuredOnly].filter(Boolean).length}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Фильтры</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Sort */}
              <Select value={`${sortBy}-${sortOrder}`} onValueChange={handleSortChange}>
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="Сортировка" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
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
        </div>

        {/* Main Content */}
        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 bg-white rounded-xl border p-6">
              <FilterContent />
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Active Filters */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="text-sm text-gray-500">Фильтры:</span>
                {selectedCategory && (
                  <Badge variant="secondary" className="gap-1">
                    {categories.find((c) => c.id === selectedCategory)?.name}
                    <button
                      onClick={() => handleCategoryChange(null)}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    &quot;{searchQuery}&quot;
                    <button
                      onClick={() => setSearchQuery('')}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {(minPrice !== null || maxPrice !== null) && (
                  <Badge variant="secondary" className="gap-1">
                    {minPrice?.toLocaleString('ru-RU') || '0'} ₽ -{' '}
                    {maxPrice?.toLocaleString('ru-RU') || '∞'} ₽
                    <button
                      onClick={() => {
                        setMinPrice(null)
                        setMaxPrice(null)
                        setPriceRange([0, 10000])
                      }}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {featuredOnly && (
                  <Badge variant="secondary" className="gap-1">
                    Хиты продаж
                    <button
                      onClick={() => setFeaturedOnly(false)}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-green-600 hover:text-green-700"
                >
                  Сбросить все
                </Button>
              </div>
            )}

            {/* Products */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-square rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border">
                <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">
                  Товары не найдены
                </h3>
                <p className="text-gray-500 mb-6">
                  Попробуйте изменить параметры поиска или сбросить фильтры
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Сбросить фильтры
                </Button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'space-y-4'
                }
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        className={
                          currentPage === 1
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>

                    {/* Page numbers */}
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                      .filter((page) => {
                        // Show first, last, current, and surrounding pages
                        return (
                          page === 1 ||
                          page === pagination.totalPages ||
                          Math.abs(page - currentPage) <= 1
                        )
                      })
                      .map((page, idx, arr) => (
                        <PaginationItem key={page}>
                          {idx > 0 && arr[idx - 1] !== page - 1 && (
                            <PaginationEllipsis />
                          )}
                          <PaginationLink
                            onClick={() => setCurrentPage(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ))}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          setCurrentPage((p) =>
                            Math.min(pagination.totalPages, p + 1)
                          )
                        }
                        className={
                          currentPage === pagination.totalPages
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
