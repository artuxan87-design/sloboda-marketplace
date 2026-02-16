import { Metadata } from 'next'
import { db } from '@/lib/db'

export async function generateMetadata(): Promise<Metadata> {
  const page = await db.staticPage.findUnique({
    where: { slug: 'contacts' },
  })

  return {
    title: page?.metaTitle || 'Контакты',
    description: page?.metaDescription || 'Контактная информация крестьянского хозяйства Стерлигова',
    keywords: page?.keywords,
    openGraph: {
      title: page?.metaTitle || 'Контакты',
      description: page?.metaDescription || '',
      type: 'website',
    },
  }
}

// Структурированные данные для локального бизнеса
const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Крестьянское хозяйство Пантелеимона Стерлигова',
  image: 'https://sloboda.ru/logo.png',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Слобода Германа Стерлигова',
    addressLocality: 'Истринский район',
    addressRegion: 'Московская область',
    addressCountry: 'RU',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 55.9,
    longitude: 36.8,
  },
  url: 'https://sloboda.ru',
  telephone: '+7-495-150-00-00',
  email: 'info@sterligov.shop',
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '18:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: 'Saturday',
      opens: '10:00',
      closes: '16:00',
    },
  ],
}

export default async function ContactsPage() {
  const page = await db.staticPage.findUnique({
    where: { slug: 'contacts' },
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      <div className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-br from-green-600 via-green-500 to-emerald-500 text-white py-16">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-6 opacity-80">
              <a href="/" className="hover:underline">Главная</a>
              <span className="mx-2">/</span>
              <span>Контакты</span>
            </nav>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Контакты
            </h1>
            <p className="text-xl opacity-90 max-w-2xl">
              Свяжитесь с нами для заказа или консультации
            </p>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto grid lg:grid-cols-2 gap-8">
            {/* Contact Info */}
            <article className="bg-white rounded-2xl shadow-lg p-8">
              {page?.content ? (
                <div 
                  className="prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ __html: page.content }}
                />
              ) : (
                <div className="prose prose-lg max-w-none">
                  <h2>Свяжитесь с нами</h2>
                  
                  <div className="space-y-6 not-prose">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Телефон</h3>
                        <p className="text-gray-600">+7 (495) 150-00-00</p>
                        <p className="text-sm text-gray-500">Ежедневно с 9:00 до 18:00</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Email</h3>
                        <p className="text-gray-600">info@sterligov.shop</p>
                        <p className="text-sm text-gray-500">Ответим в течение 24 часов</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Адрес</h3>
                        <p className="text-gray-600">Московская область,</p>
                        <p className="text-gray-600">Истринский район, слобода Германа Стерлигова</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </article>

            {/* Contact Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-xl font-bold mb-6 text-gray-900">Напишите нам</h2>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Ваше имя"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Телефон</label>
                  <input 
                    type="tel" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Сообщение</label>
                  <textarea 
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Ваш вопрос или сообщение..."
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 rounded-lg transition-colors"
                >
                  Отправить сообщение
                </button>
              </form>
            </div>
          </div>

          {/* Working Hours */}
          <div className="max-w-4xl mx-auto mt-8 bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-xl font-bold mb-6 text-gray-900">Режим работы</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Понедельник — Пятница</span>
                <span className="font-medium">9:00 — 18:00</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Суббота</span>
                <span className="font-medium">10:00 — 16:00</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Воскресенье</span>
                <span className="font-medium text-red-600">Выходной</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}
