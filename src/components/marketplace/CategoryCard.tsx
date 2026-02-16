'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import {
  Leaf,
  Apple,
  Carrot,
  Fish,
  Wheat,
  Croissant,
  Pizza,
  Soup,
  Salad,
  Cherry,
  IceCreamBowl,
  Wine,
  Package,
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

interface CategoryCardProps {
  category: Category
}

// Map of icon names to Lucide icons
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Leaf,
  Apple,
  Carrot,
  Fish,
  Wheat,
  Croissant,
  Pizza,
  Soup,
  Salad,
  Cherry,
  IceCreamBowl,
  Wine,
  default: Package,
}

export default function CategoryCard({ category }: CategoryCardProps) {
  // Get the icon component
  const IconComponent =
    category.icon && iconMap[category.icon]
      ? iconMap[category.icon]
      : iconMap.default

  return (
    <Link href={`/catalog?category=${category.id}`}>
      <Card className="group overflow-hidden border border-gray-200 hover:border-green-300 hover:shadow-lg transition-all duration-300 cursor-pointer">
        <CardContent className="p-6 flex flex-col items-center text-center">
          {/* Icon */}
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center mb-4 group-hover:from-green-100 group-hover:to-green-200 transition-colors">
            <IconComponent className="h-8 w-8 text-green-600" />
          </div>

          {/* Name */}
          <h3 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
            {category.name}
          </h3>

          {/* Product Count */}
          <p className="mt-1 text-sm text-gray-500">
            {category._count?.products || 0} товаров
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
