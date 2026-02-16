import { Metadata } from 'next'
import { db } from '@/lib/db'

export async function generateMetadata(): Promise<Metadata> {
  const page = await db.staticPage.findUnique({
    where: { slug: 'partners' },
  })

  return {
    title: page?.metaTitle || 'Сотрудничество',
    description: page?.metaDescription || 'Станьте продавцом на маркетплейсе Слобода',
    keywords: page?.keywords,
    openGraph: {
      title: page?.metaTitle || 'Для партнёров',
      description: page?.metaDescription || '',
      type: 'website',
    },
  }
}

export default async function PartnersPage() {
  const page = await db.staticPage.findUnique({
    where: { slug: 'partners' },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-br from-amber-600 via-amber-500 to-orange-500 text-white py-16">
        <div className="container mx-auto px-4">
          <nav className="text-sm mb-6 opacity-80">
            <a href="/" className="hover:underline">Главная</a>
            <span className="mx-2">/</span>
            <span>Для партнёров</span>
          </nav>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">
            Сотрудничество
          </h1>
          <p className="text-xl opacity-90 max-w-2xl">
            Приглашаем фермеров и производителей натуральных продуктов к партнёрству
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Benefits */}
          <section className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <svg className="h-7 w-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Прямые продажи</h3>
              <p className="text-sm text-gray-600">Продавайте напрямую покупателям без посредников и торговых наценок</p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <svg className="h-7 w-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Свой магазин</h3>
              <p className="text-sm text-gray-600">Создайте страницу хозяйства с описанием и контактами</p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <svg className="h-7 w-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Целевая аудитория</h3>
              <p className="text-sm text-gray-600">Посетители, которые ищут именно натуральные продукты</p>
            </div>
          </section>

          {/* Content */}
          <article className="bg-white rounded-2xl shadow-lg p-8 lg:p-12">
            {page?.content ? (
              <div 
                className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-li:text-gray-700"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            ) : (
              <div className="prose prose-lg max-w-none">
                <h2>Почему стоит присоединиться</h2>
                <p>Маркетплейс «Слобода» — это платформа для фермеров и производителей натуральных продуктов. Здесь вы можете продавать свою продукцию напрямую покупателям.</p>
                
                <h2>Условия сотрудничества</h2>
                <h3>Требования к продавцам</h3>
                <ul>
                  <li>Производство натуральных продуктов без ГМО и консервантов</li>
                  <li>Соблюдение санитарных норм</li>
                  <li>Качественные фотографии продукции</li>
                </ul>
                
                <h3>Комиссия</h3>
                <p>Комиссия платформы — 10% от суммы продажи.</p>
              </div>
            )}
          </article>

          {/* CTA */}
          <div className="mt-8 bg-gradient-to-r from-green-600 to-emerald-500 rounded-2xl shadow-lg p-8 text-center text-white">
            <h2 className="text-2xl font-bold mb-4">Готовы начать продавать?</h2>
            <p className="mb-6 opacity-90">Нажмите кнопку «Стать продавцом» в шапке сайта и заполните форму</p>
            <a 
              href="/"
              className="inline-block bg-white text-green-600 font-medium px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Стать продавцом
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
