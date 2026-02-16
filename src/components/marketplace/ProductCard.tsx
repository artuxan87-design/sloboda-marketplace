'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, Star, Check } from 'lucide-react'
import { useCartStore, cartApi, type CartProduct } from './CartContext'
import { useState } from 'react'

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

interface ProductCardProps {
  product: Product
}

// Default placeholder image
const DEFAULT_IMAGE =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPtCf0YDQuNC70L7QttC10L3QuNC1PC90ZXh0Pjwvc3ZnPg=='

export default function ProductCard({ product }: ProductCardProps) {
  const [isAdding, setIsAdding] = useState(false)
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0

  const handleAddToCart = async () => {
    setIsAdding(true)
    try {
      const cartItem = await cartApi.addToCart(product.id, 1)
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
      openCart()
    } catch (error) {
      console.error('Failed to add to cart:', error)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Card className="group overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-lg transition-all duration-300">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {/* Image */}
        <Image
          src={product.mainImage || DEFAULT_IMAGE}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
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
        </div>

        {/* Quick Add Button */}
        <Button
          size="icon"
          className="absolute bottom-2 right-2 h-10 w-10 rounded-full bg-green-600 hover:bg-green-700 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          onClick={handleAddToCart}
          disabled={isAdding || product.stock === 0}
        >
          <ShoppingCart className="h-5 w-5" />
        </Button>
      </div>

      <CardContent className="p-4 space-y-3">
        {/* Category */}
        {product.category && (
          <Link
            href={`/catalog?category=${product.category.id}`}
            className="text-xs text-green-600 hover:text-green-700 font-medium"
          >
            {product.category.name}
          </Link>
        )}

        {/* Product Name */}
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-green-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Seller */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">{product.seller.farmName}</span>
          {product.seller.verified && (
            <Check className="h-4 w-4 text-green-500" />
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">
              {product.price.toLocaleString('ru-RU')} ₽
            </span>
            {product.oldPrice && (
              <span className="text-sm text-gray-400 line-through">
                {product.oldPrice.toLocaleString('ru-RU')} ₽
              </span>
            )}
            <span className="text-sm text-gray-400">/ {product.unit}</span>
          </div>
        </div>

        {/* Rating */}
        {product.rating > 0 && (
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-sm text-gray-400">
              ({product.reviewsCount} отзывов)
            </span>
          </div>
        )}

        {/* Stock Status */}
        {product.stock === 0 ? (
          <p className="text-sm text-red-500 font-medium">Нет в наличии</p>
        ) : product.stock < 10 ? (
          <p className="text-sm text-amber-600 font-medium">
            Осталось {product.stock} шт.
          </p>
        ) : null}

        {/* Add to Cart Button */}
        <Button
          className="w-full bg-green-600 hover:bg-green-700 text-white"
          onClick={handleAddToCart}
          disabled={isAdding || product.stock === 0}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {isAdding ? 'Добавление...' : 'В корзину'}
        </Button>
      </CardContent>
    </Card>
  )
}
