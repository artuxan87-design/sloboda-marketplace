'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Settings, 
  LogOut,
  Store,
  Menu,
  X
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'

const navigation = [
  { name: 'Дашборд', href: '/seller', icon: LayoutDashboard },
  { name: 'Товары', href: '/seller/products', icon: Package },
  { name: 'Заказы', href: '/seller/orders', icon: ShoppingCart },
  { name: 'Настройки', href: '/seller/settings', icon: Settings },
]

interface SellerInfo {
  id: string
  farmName: string
  status: string
  logo: string | null
}

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sellerInfo, setSellerInfo] = useState<SellerInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSellerInfo = async () => {
      try {
        const response = await fetch('/api/seller/profile')
        if (response.ok) {
          const data = await response.json()
          setSellerInfo(data.seller)
        }
      } catch (error) {
        console.error('Error fetching seller info:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSellerInfo()
  }, [])

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (response.ok) {
        toast.success('Вы вышли из аккаунта')
        window.location.href = '/'
      }
    } catch {
      toast.error('Ошибка при выходе')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <Link href="/" className="flex items-center gap-2">
              <Store className="h-6 w-6 text-green-600" />
              <span className="font-semibold text-lg text-gray-900">Слобода</span>
            </Link>
            <button 
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Seller info */}
          <div className="p-4 border-b border-gray-200">
            {loading ? (
              <div className="animate-pulse">
                <div className="h-10 w-10 bg-gray-200 rounded-full mb-2" />
                <div className="h-4 w-24 bg-gray-200 rounded" />
              </div>
            ) : sellerInfo ? (
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  {sellerInfo.logo ? (
                    <img 
                      src={sellerInfo.logo} 
                      alt={sellerInfo.farmName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <Store className="h-5 w-5 text-green-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm text-gray-900">{sellerInfo.farmName}</p>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    sellerInfo.status === 'APPROVED' 
                      ? "bg-green-100 text-green-700" 
                      : sellerInfo.status === 'PENDING'
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  )}>
                    {sellerInfo.status === 'APPROVED' 
                      ? 'Одобрен' 
                      : sellerInfo.status === 'PENDING'
                      ? 'На модерации'
                      : 'Отклонен'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Не удалось загрузить данные</p>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || 
                (item.href !== '/seller' && pathname.startsWith(item.href))
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-green-50 text-green-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-gray-600 hover:text-red-600 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Выйти
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 flex items-center px-4 lg:px-6">
          <button 
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
          <div className="flex-1 lg:flex-none" />
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
