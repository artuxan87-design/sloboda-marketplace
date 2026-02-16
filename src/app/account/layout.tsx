'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Header from '@/components/marketplace/Header'
import Footer from '@/components/marketplace/Footer'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  LayoutDashboard,
  Package,
  User,
  MapPin,
  Heart,
  Settings,
  LogOut,
  Sprout,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserData {
  id: string
  name: string | null
  email: string
  phone: string | null
  avatar: string | null
}

const sidebarItems = [
  {
    title: 'Главная',
    href: '/account',
    icon: LayoutDashboard,
  },
  {
    title: 'Мои заказы',
    href: '/account/orders',
    icon: Package,
  },
  {
    title: 'Профиль',
    href: '/account/profile',
    icon: User,
  },
  {
    title: 'Адреса доставки',
    href: '/account/addresses',
    icon: MapPin,
  },
  {
    title: 'Избранное',
    href: '/account/favorites',
    icon: Heart,
  },
]

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/account/profile')
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        }
      } catch (error) {
        console.error('Error fetching user:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }
    return email.slice(0, 2).toUpperCase()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-green-600 transition-colors">
            Главная
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900">Личный кабинет</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* User Info */}
              <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50">
                {loading ? (
                  <div className="flex items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-green-600" />
                  </div>
                ) : user ? (
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 border-2 border-white shadow-md">
                      <AvatarImage src={user.avatar || undefined} />
                      <AvatarFallback className="bg-green-600 text-white text-lg font-semibold">
                        {getInitials(user.name, user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {user.name || 'Пользователь'}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                      {user.phone && (
                        <p className="text-xs text-gray-400 truncate">{user.phone}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 border-2 border-white shadow-md">
                      <AvatarFallback className="bg-gray-400 text-white text-lg font-semibold">
                        <Sprout className="h-6 w-6" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-gray-900">Гость</h3>
                      <p className="text-sm text-gray-500">Войдите в аккаунт</p>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Navigation */}
              <nav className="p-3">
                <ul className="space-y-1">
                  {sidebarItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                            isActive
                              ? 'bg-green-50 text-green-700'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          )}
                        >
                          <item.icon className={cn(
                            'h-5 w-5',
                            isActive ? 'text-green-600' : 'text-gray-400'
                          )} />
                          {item.title}
                          {item.href === '/account/favorites' && (
                            <Badge variant="secondary" className="ml-auto bg-green-100 text-green-700">
                              0
                            </Badge>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              <Separator />

              {/* Settings & Logout */}
              <div className="p-3">
                <Link
                  href="/account/profile"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all"
                >
                  <Settings className="h-5 w-5 text-gray-400" />
                  Настройки
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 p-5 bg-gradient-to-br from-green-600 to-emerald-500 rounded-2xl text-white">
              <h4 className="font-semibold mb-2">Хотите продавать?</h4>
              <p className="text-sm text-white/80 mb-4">
                Станьте продавцом на нашей платформе
              </p>
              <Button variant="secondary" size="sm" className="bg-white text-green-700 hover:bg-gray-100">
                Стать продавцом
              </Button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  )
}
