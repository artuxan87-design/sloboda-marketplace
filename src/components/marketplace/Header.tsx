'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  ShoppingCart,
  Menu,
  Home,
  Grid3X3,
  Users,
  Sprout,
  Package,
  Loader2,
  Info,
  FileText,
  Truck,
  Phone,
  HelpCircle,
  Handshake,
  ChevronDown,
  User,
} from 'lucide-react'
import { useCartStore } from './CartContext'
import CartDrawer from './CartDrawer'
import SellerRegistrationModal from './SellerRegistrationModal'
import AddProductModal from './AddProductModal'

const navItems = [
  { href: '/', label: 'Главная', icon: Home },
  { href: '/catalog', label: 'Каталог', icon: Grid3X3 },
  { href: '/#sellers', label: 'Продавцы', icon: Users },
]

const infoMenuItems = [
  { href: '/about', label: 'О нас', icon: Info },
  { href: '/delivery', label: 'Доставка и оплата', icon: Truck },
  { href: '/contacts', label: 'Контакты', icon: Phone },
  { href: '/faq', label: 'FAQ', icon: HelpCircle },
  { href: '/partners', label: 'Сотрудничество', icon: Handshake },
]

interface SellerInfo {
  id: string
  farmName: string
  status: string
}

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sellerRegistrationOpen, setSellerRegistrationOpen] = useState(false)
  const [addProductOpen, setAddProductOpen] = useState(false)
  const [sellerInfo, setSellerInfo] = useState<SellerInfo | null>(null)
  const [isLoadingSeller, setIsLoadingSeller] = useState(true)
  const totalItems = useCartStore((state) => state.totalItems)
  const openCart = useCartStore((state) => state.openCart)

  // Check if user is a seller
  useEffect(() => {
    const checkSellerStatus = async () => {
      try {
        setIsLoadingSeller(true)
        const response = await fetch('/api/auth/register-seller')
        if (response.ok) {
          const data = await response.json()
          setSellerInfo(data.seller)
        }
      } catch (error) {
        console.error('Error checking seller status:', error)
      } finally {
        setIsLoadingSeller(false)
      }
    }

    checkSellerStatus()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/catalog?search=${encodeURIComponent(searchQuery)}`
    }
  }

  const handleSellerButtonClick = () => {
    if (sellerInfo) {
      setAddProductOpen(true)
    } else {
      setSellerRegistrationOpen(true)
    }
  }

  const handleSellerRegistrationSuccess = async () => {
    try {
      const response = await fetch('/api/auth/register-seller')
      if (response.ok) {
        const data = await response.json()
        setSellerInfo(data.seller)
      }
    } catch (error) {
      console.error('Error refreshing seller status:', error)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg group-hover:shadow-xl transition-shadow">
              <Sprout className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              Слобода
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-600 transition-colors"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}

            {/* Information Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-600 transition-colors cursor-pointer">
                <FileText className="h-4 w-4" />
                Информация
                <ChevronDown className="h-3 w-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {infoMenuItems.map((item) => (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <item.icon className="h-4 w-4 text-green-600" />
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center flex-1 max-w-md mx-8"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                placeholder="Поиск товаров..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200 focus:border-green-500 focus:ring-green-500"
              />
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Account Button */}
            <Link href="/account" className="hidden md:block">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Cart Button */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={openCart}
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-green-500 text-white text-xs">
                  {totalItems}
                </Badge>
              )}
            </Button>

            {/* Seller Button */}
            {!isLoadingSeller && (
              sellerInfo ? (
                <Link href="/seller" className="hidden md:block">
                  <Button
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Package className="h-4 w-4 mr-2" />
                    Мой магазин
                  </Button>
                </Link>
              ) : (
                <Button
                  onClick={handleSellerButtonClick}
                  className="hidden md:flex bg-green-600 hover:bg-green-700 text-white"
                >
                  Стать продавцом
                </Button>
              )
            )}

            {/* Loading state */}
            {isLoadingSeller && (
              <Button
                disabled
                className="hidden md:flex bg-green-600 text-white"
              >
                <Loader2 className="h-4 w-4 animate-spin" />
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Sprout className="h-5 w-5 text-green-600" />
                    Меню
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  {/* Mobile Search */}
                  <form onSubmit={handleSearch} className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="search"
                      placeholder="Поиск товаров..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </form>

                  {/* Mobile Nav Links */}
                  <nav className="space-y-2">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <item.icon className="h-5 w-5 text-green-600" />
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    ))}
                    {/* Account Link */}
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <User className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Личный кабинет</span>
                    </Link>
                  </nav>

                  {/* Mobile Info Links */}
                  <div className="pt-4 border-t">
                    <p className="text-xs text-gray-500 uppercase mb-2 px-3">Информация</p>
                    <nav className="space-y-2">
                      {infoMenuItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <item.icon className="h-5 w-5 text-green-600" />
                          <span className="font-medium">{item.label}</span>
                        </Link>
                      ))}
                    </nav>
                  </div>

                  {/* Mobile Seller Button */}
                  {!isLoadingSeller && (
                    sellerInfo ? (
                      <Link href="/seller" onClick={() => setMobileMenuOpen(false)}>
                        <Button
                          className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                        >
                          <Package className="h-4 w-4 mr-2" />
                          Мой магазин
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        onClick={() => {
                          setMobileMenuOpen(false)
                          handleSellerButtonClick()
                        }}
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                      >
                        Стать продавцом
                      </Button>
                    )
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Seller Registration Modal */}
      <SellerRegistrationModal
        open={sellerRegistrationOpen}
        onOpenChange={setSellerRegistrationOpen}
        onSuccess={handleSellerRegistrationSuccess}
      />

      {/* Add Product Modal */}
      <AddProductModal
        open={addProductOpen}
        onOpenChange={setAddProductOpen}
      />
    </header>
  )
}
