'use client'

import { useEffect, useState, use } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import Header from '@/components/marketplace/Header'
import Footer from '@/components/marketplace/Footer'
import ProductCard from '@/components/marketplace/ProductCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCartStore, cartApi } from '@/components/marketplace/CartContext'
import { toast } from 'sonner'
import {
  ShoppingCart,
  Star,
  Check,
  Minus,
  Plus,
  Heart,
  Share2,
  Truck,
  Shield,
  RefreshCw,
  MapPin,
  Package,
  MessageSquare,
} from 'lucide-react'

interface ProductDetail {
  id: string
  name: string
  slug: string
  description: string | null
  mainImage: string | null
  images: string | null
  price: number
  oldPrice: number | null
  unit: string
  weight: number | null
  stock: number
  featured: boolean
  rating: number
  reviewsCount: number
  views: number
  features: string | null
  seller: {
    id: string
    farmName: string
    description: string | null
    rating: number
    verified: boolean
    region: string | null
    logo: string | null
    reviewsCount: number
    salesCount: number
  }
  category: {
    id: string
    name: string
    slug: string
  } | null
}

interface RelatedProduct {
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

const DEFAULT_IMAGE =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPtCf0YDQuNC70L7QttC10L3QuNC1PC90ZXh0Pjwvc3ZnPg=='

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params)
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<RelatedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)

  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/products/slug/${resolvedParams.slug}`)
        if (response.ok) {
          const data = await response.json()
          setProduct(data)

          // Fetch related products from same category
          if (data.category?.id) {
            const relatedRes = await fetch(
              `/api/products?category=${data.category.id}&limit=4`
            )
            if (relatedRes.ok) {
              const related = await relatedRes.json()
              setRelatedProducts(
                related.filter((p: RelatedProduct) => p.id !== data.id).slice(0, 4)
              )
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch product:', error)
        toast.error('Не удалось загрузить товар')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [resolvedParams.slug])

  const handleAddToCart = async () => {
    if (!product) return

    setIsAdding(true)
    try {
      const cartItem = await cartApi.addToCart(product.id, quantity)
      addItem({
        id: cartItem.id,
        productId: product.id,
        quantity: cartItem.quantity,
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          mainImage: product.mainImage,
          seller: product.seller,
        },
      })
      toast.success('Товар добавлен в корзину')
      openCart()
    } catch (error) {
      console.error('Failed to add to cart:', error)
      toast.error('Не удалось добавить товар в корзину')
    } finally {
      setIsAdding(false)
    }
  }

  const discount = product?.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0

  // Parse images from JSON string
  const productImages = product?.images
    ? JSON.parse(product.images)
    : product?.mainImage
    ? [product.mainImage]
    : [DEFAULT_IMAGE]

  // Parse features from JSON string
  const productFeatures = product?.features
    ? JSON.parse(product.features)
    : {}

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Skeleton className="aspect-square rounded-2xl" />
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="w-20 h-20 rounded-lg" />
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-12 w-1/3" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Товар не найден
          </h1>
          <p className="text-gray-500 mb-6">
            Возможно, товар был удален или перемещен
          </p>
          <Link href="/">
            <Button className="bg-green-600 hover:bg-green-700 text-white">
              Вернуться на главную
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-green-600">
            Главная
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                href={`/?category=${product.category.id}#catalog`}
                className="hover:text-green-600"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-gray-900">{product.name}</span>
        </nav>

        {/* Product Section */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Images Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border">
              <Image
                src={productImages[selectedImage] || DEFAULT_IMAGE}
                alt={product.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.featured && (
                  <Badge className="bg-amber-500 hover:bg-amber-600 text-white">
                    Хит продаж
                  </Badge>
                )}
                {discount > 0 && (
                  <Badge className="bg-red-500 hover:bg-red-600 text-white">
                    -{discount}%
                  </Badge>
                )}
                {product.stock === 0 && (
                  <Badge className="bg-gray-500 text-white">Нет в наличии</Badge>
                )}
              </div>
            </div>

            {/* Thumbnails */}
            {productImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {productImages.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === idx
                        ? 'border-green-500'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={img || DEFAULT_IMAGE}
                      alt={`${product.name} ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category */}
            {product.category && (
              <Link
                href={`/?category=${product.category.id}#catalog`}
                className="inline-block text-sm text-green-600 hover:text-green-700 font-medium"
              >
                {product.category.name}
              </Link>
            )}

            {/* Name */}
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              {product.name}
            </h1>

            {/* Rating and Reviews */}
            <div className="flex items-center gap-4">
              {product.rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold">{product.rating.toFixed(1)}</span>
                </div>
              )}
              <span className="text-gray-500">
                {product.reviewsCount} отзывов
              </span>
              <span className="text-gray-500">•</span>
              <span className="text-gray-500">{product.views} просмотров</span>
            </div>

            {/* Seller */}
            <Link
              href={`/?seller=${product.seller.id}#sellers`}
              className="flex items-center gap-3 p-3 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white">
                {product.seller.logo ? (
                  <Image
                    src={product.seller.logo}
                    alt={product.seller.farmName}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-green-100">
                    <Package className="h-6 w-6 text-green-600" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">
                    {product.seller.farmName}
                  </span>
                  {product.seller.verified && (
                    <Check className="h-4 w-4 text-green-500" />
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  {product.seller.region && (
                    <>
                      <MapPin className="h-3 w-3" />
                      <span>{product.seller.region}</span>
                    </>
                  )}
                  <span>•</span>
                  <span>{product.seller.salesCount} продаж</span>
                </div>
              </div>
            </Link>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl lg:text-4xl font-bold text-gray-900">
                {product.price.toLocaleString('ru-RU')} ₽
              </span>
              {product.oldPrice && (
                <span className="text-xl text-gray-400 line-through">
                  {product.oldPrice.toLocaleString('ru-RU')} ₽
                </span>
              )}
              <span className="text-gray-500">/ {product.unit}</span>
            </div>

            {/* Stock Status */}
            {product.stock === 0 ? (
              <Badge variant="destructive">Нет в наличии</Badge>
            ) : product.stock < 10 ? (
              <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                Осталось {product.stock} шт.
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                В наличии
              </Badge>
            )}

            {/* Quantity and Add to Cart */}
            <div className="flex items-center gap-4">
              {/* Quantity Selector */}
              <div className="flex items-center border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="rounded-r-none"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="rounded-l-none"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Add to Cart Button */}
              <Button
                size="lg"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={handleAddToCart}
                disabled={isAdding || product.stock === 0}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                {isAdding ? 'Добавление...' : 'В корзину'}
              </Button>

              {/* Wishlist */}
              <Button variant="outline" size="icon">
                <Heart className="h-5 w-5" />
              </Button>

              {/* Share */}
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  toast.success('Ссылка скопирована')
                }}
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Features */}
            {Object.keys(productFeatures).length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900">Характеристики</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(productFeatures).map(([key, value]) => (
                    <div key={key} className="flex justify-between p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">{key}</span>
                      <span className="font-medium">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div className="text-center">
                <Truck className="h-6 w-6 mx-auto text-green-600 mb-1" />
                <span className="text-xs text-gray-600">Быстрая доставка</span>
              </div>
              <div className="text-center">
                <Shield className="h-6 w-6 mx-auto text-green-600 mb-1" />
                <span className="text-xs text-gray-600">Гарантия качества</span>
              </div>
              <div className="text-center">
                <RefreshCw className="h-6 w-6 mx-auto text-green-600 mb-1" />
                <span className="text-xs text-gray-600">Возврат 14 дней</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs: Description, Reviews */}
        <div className="mt-12">
          <Tabs defaultValue="description">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="description">Описание</TabsTrigger>
              <TabsTrigger value="reviews">Отзывы ({product.reviewsCount})</TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="mt-6">
              <div className="prose max-w-none bg-white p-6 rounded-xl border">
                {product.description ? (
                  <p className="whitespace-pre-line">{product.description}</p>
                ) : (
                  <p className="text-gray-500">
                    Описание товара отсутствует
                  </p>
                )}
              </div>
            </TabsContent>
            <TabsContent value="reviews" className="mt-6">
              <div className="bg-white p-6 rounded-xl border">
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Отзывов пока нет
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Будьте первым, кто оставит отзыв
                  </p>
                  <Button variant="outline">Написать отзыв</Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Похожие товары
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
