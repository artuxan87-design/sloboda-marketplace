'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, Check, MapPin } from 'lucide-react'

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

interface SellerCardProps {
  seller: Seller
}

// Default placeholder for logo
const DEFAULT_LOGO =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPtCf0YDQuNC70L7QttC10L3QuNC1PC90ZXh0Pjwvc3ZnPg=='

export default function SellerCard({ seller }: SellerCardProps) {
  return (
    <Card className="group overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          {/* Logo */}
          <div className="relative h-16 w-16 flex-shrink-0 rounded-full overflow-hidden border-2 border-green-100 group-hover:border-green-300 transition-colors">
            <Image
              src={seller.logo || DEFAULT_LOGO}
              alt={seller.farmName}
              fill
              className="object-cover"
              sizes="64px"
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/seller/${seller.id}`}
                className="font-semibold text-gray-900 hover:text-green-600 transition-colors truncate"
              >
                {seller.farmName}
              </Link>
              {seller.verified && (
                <Badge className="bg-green-100 text-green-700 border-0 shrink-0">
                  <Check className="h-3 w-3 mr-1" />
                  Проверен
                </Badge>
              )}
            </div>

            {/* Region */}
            {seller.region && (
              <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                <MapPin className="h-3 w-3" />
                <span>{seller.region}</span>
              </div>
            )}

            {/* Rating */}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-medium">
                  {seller.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-gray-400">
                {seller.reviewsCount} отзывов
              </span>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
              <span>{seller._count?.products || 0} товаров</span>
              <span>{seller.salesCount} продаж</span>
            </div>
          </div>
        </div>

        {/* Description */}
        {seller.description && (
          <p className="mt-4 text-sm text-gray-600 line-clamp-2">
            {seller.description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
