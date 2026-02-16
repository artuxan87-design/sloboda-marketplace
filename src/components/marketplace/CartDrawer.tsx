'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useCartStore, cartApi } from './CartContext'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

// Default placeholder image
const DEFAULT_IMAGE =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPtCf0YDQuNC70L7QttC10L3QuNC1PC90ZXh0Pjwvc3ZnPg=='

export default function CartDrawer() {
  const router = useRouter()
  const {
    items,
    isOpen,
    closeCart,
    totalItems,
    totalPrice,
    updateItem,
    removeItem,
    setItems,
    setLoading,
  } = useCartStore()
  const [isLoading, setIsLoading] = useState(false)

  const handleCheckout = () => {
    closeCart()
    router.push('/checkout')
  }

  // Fetch cart from API on mount
  useEffect(() => {
    const fetchCart = async () => {
      setLoading(true)
      try {
        const cartItems = await cartApi.fetchCart()
        setItems(
          cartItems.map((item: any) => ({
            id: item.id,
            productId: item.productId,
            quantity: item.quantity,
            product: {
              id: item.product.id,
              name: item.product.name,
              price: item.product.price,
              unit: item.product.unit,
              mainImage: item.product.mainImage,
              seller: item.product.seller,
            },
          }))
        )
      } catch (error) {
        console.error('Failed to fetch cart:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCart()
  }, [setItems, setLoading])

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    try {
      if (quantity <= 0) {
        await cartApi.removeFromCart(productId)
        removeItem(productId)
      } else {
        await cartApi.updateQuantity(productId, quantity)
        updateItem(productId, quantity)
      }
    } catch (error) {
      console.error('Failed to update quantity:', error)
    }
  }

  const handleRemove = async (productId: string) => {
    try {
      await cartApi.removeFromCart(productId)
      removeItem(productId)
    } catch (error) {
      console.error('Failed to remove item:', error)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-green-600" />
            Корзина
            {totalItems > 0 && (
              <span className="text-sm font-normal text-gray-500">
                ({totalItems} товаров)
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">
              Корзина пуста
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Добавьте товары из каталога
            </p>
            <Button onClick={closeCart} className="bg-green-600 hover:bg-green-700">
              Перейти к покупкам
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="space-y-4 py-4">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-4 bg-gray-50 rounded-lg p-3"
                  >
                    {/* Image */}
                    <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden border bg-white">
                      <Image
                        src={item.product.mainImage || DEFAULT_IMAGE}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${item.productId}`}
                        onClick={closeCart}
                        className="font-medium text-sm text-gray-900 hover:text-green-600 line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.product.seller.farmName}
                      </p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {item.product.price.toLocaleString('ru-RU')} ₽ /{' '}
                        {item.product.unit}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            handleUpdateQuantity(item.productId, item.quantity - 1)
                          }
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            handleUpdateQuantity(item.productId, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 ml-auto text-gray-400 hover:text-red-500"
                          onClick={() => handleRemove(item.productId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="border-t pt-4 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Итого:</span>
                <span className="font-bold text-lg text-gray-900">
                  {totalPrice.toLocaleString('ru-RU')} ₽
                </span>
              </div>

              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                onClick={handleCheckout}
              >
                Оформить заказ
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>

              <Button variant="outline" className="w-full" onClick={closeCart}>
                Продолжить покупки
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
