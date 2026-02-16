import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { db } from '@/lib/db'

export const metadata: Metadata = {
  title: 'О нас — Крестьянское хозяйство Стерлиговых | Натуральные продукты',
  description: 'Крестьянское хозяйство Пантелеимона Стерлигова — производство натуральных продуктов без ГМО и химии. Хлеб на закваске из русской печи, молоко от коров пастбищного содержания, натуральный мёд. Свежие фермерские продукты с доставкой.',
  keywords: 'крестьянское хозяйство, Стерлигов, натуральные продукты, фермерские продукты, хлеб на закваске, натуральный мёд, фермерское молоко, без ГМО',
  openGraph: {
    title: 'Крестьянское хозяйство Стерлиговых — Натуральные продукты',
    description: 'Производство натуральных продуктов без ГМО и химии. Хлеб на закваске, молочные продукты, мёд.',
    images: ['/images/farm-hero.png'],
    type: 'website',
  },
}

// Структурированные данные
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Крестьянское хозяйство Пантелеимона Стерлигова',
  description: 'Производство натуральных продуктов питания без ГМО, консервантов и химии',
  url: 'https://sloboda.ru',
  logo: 'https://sloboda.ru/logo.png',
  image: 'https://sloboda.ru/images/farm-hero.png',
  foundingDate: '2005',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Слобода Германа Стерлигова',
    addressLocality: 'Истринский район',
    addressRegion: 'Московская область',
    addressCountry: 'RU',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+7-495-150-00-00',
    contactType: 'customer service',
    availableLanguage: 'Russian',
  },
  sameAs: [
    'https://vk.com/sterligov.shop',
    'https://t.me/sterligov_shop',
  ],
}

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/farm-hero.png"
              alt="Крестьянское хозяйство Стерлиговых — натуральные продукты"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
          </div>
          
          <div className="relative z-10 container mx-auto px-4 text-center text-white">
            <span className="inline-block px-4 py-2 bg-green-600/90 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
              🌾 С 2005 года производим натуральные продукты
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Крестьянское хозяйство<br />
              <span className="text-green-400">Пантелеимона Стерлигова</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto mb-10">
              Настоящая еда без химикатов, ГМО и фабричных обманов.
              Только сила земли и честный труд.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/#catalog"
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-green-600/30"
              >
                Смотреть каталог
              </Link>
              <Link
                href="#philosophy"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl backdrop-blur-sm transition-all border border-white/30"
              >
                Узнать больше
              </Link>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <svg className="w-6 h-6 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-green-600 text-white">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold mb-2">20+</div>
                <div className="text-green-100">Лет опыта</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold mb-2">20+</div>
                <div className="text-green-100">Видов продукции</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold mb-2">1500+</div>
                <div className="text-green-100">Довольных клиентов</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold mb-2">0%</div>
                <div className="text-green-100">ГМО и химии</div>
              </div>
            </div>
          </div>
        </section>

        {/* Philosophy Section */}
        <section id="philosophy" className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Наша философия</span>
              <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mt-4 mb-6">
                Настоящая еда — это просто
              </h2>
              <p className="text-xl text-gray-600">
                Мы убеждены, что еда должна быть простой и честной. Без бесконечного 
                списка ингредиентов на этикетке. Без скрытых добавок. Просто то, что 
                выращено на земле с любовью и заботой.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="group bg-gray-50 rounded-2xl p-8 hover:bg-green-50 transition-all duration-300 hover:shadow-xl">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors">
                  <span className="text-3xl">🌾</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Без ГМО и химии</h3>
                <p className="text-gray-600">
                  Мы не используем генетически модифицированные организмы, пестициды, 
                  гербициды и искусственные удобрения. Только органические методы 
                  земледелия.
                </p>
              </div>

              <div className="group bg-gray-50 rounded-2xl p-8 hover:bg-green-50 transition-all duration-300 hover:shadow-xl">
                <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-200 transition-colors">
                  <span className="text-3xl">🔥</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Традиции предков</h3>
                <p className="text-gray-600">
                  Хлеб печётся в настоящей русской печи на природной закваске. 
                  Мука мелется на каменных жерновах. Рецепты передаются из 
                  поколения в поколение.
                </p>
              </div>

              <div className="group bg-gray-50 rounded-2xl p-8 hover:bg-green-50 transition-all duration-300 hover:shadow-xl">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-200 transition-colors">
                  <span className="text-3xl">💚</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Честность и качество</h3>
                <p className="text-gray-600">
                  Мы не прячем ингредиенты и не используем маркетинговые уловки. 
                  Каждый продукт — это то, что написано на этикетке. Ничего лишнего.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bread Section */}
        <section className="py-20 bg-amber-50">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/bread-baking.png"
                  alt="Хлеб на закваске из русской печи"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-amber-600 font-semibold text-sm uppercase tracking-wider">Хлеб на закваске</span>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-6">
                  Хлеб из русской печи без промышленных дрожжей
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Наш хлеб — это возвращение к традициям. Мы используем только природную 
                  закваску: смесь муки и воды, в которой развиваются естественные дрожжи 
                  и молочнокислые бактерии.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">Мука собственного помола на каменных жерновах</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">Выпечка в настоящей русской печи</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">Без улучшителей муки и консервантов</span>
                  </li>
                </ul>
                <Link
                  href="/#catalog"
                  className="inline-flex items-center gap-2 text-amber-600 font-semibold hover:text-amber-700 transition-colors"
                >
                  Посмотреть ассортимент хлеба
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Honey Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="order-2 lg:order-1">
                <span className="text-amber-600 font-semibold text-sm uppercase tracking-wider">Мёд и пасека</span>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-6">
                  Натуральный мёд с лугов Подмосковья
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Наша пасека расположена вдали от промышленных объектов и автомагистралей. 
                  Пчёлы собирают нектар с диких луговых цветов — клевера, донника, василька, 
                  гречихи и липы.
                </p>
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-amber-50 rounded-xl p-4">
                    <div className="text-2xl font-bold text-amber-600">3+</div>
                    <div className="text-sm text-gray-600">Сорта мёда</div>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-4">
                    <div className="text-2xl font-bold text-amber-600">0°C</div>
                    <div className="text-sm text-gray-600">Термическая обработка</div>
                  </div>
                </div>
                <Link
                  href="/#catalog"
                  className="inline-flex items-center gap-2 text-amber-600 font-semibold hover:text-amber-700 transition-colors"
                >
                  Выбрать мёд
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
              <div className="order-1 lg:order-2 relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/honey-natural.png"
                  alt="Натуральный мёд с пасеки"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Dairy Section */}
        <section className="py-20 bg-gradient-to-br from-green-50 to-emerald-50">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/cows-pasture.png"
                  alt="Коровы на естественном пастбище"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Молочные продукты</span>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-6">
                  Молоко от коров пастбищного содержания
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Наши коровы пасутся на естественных лугах, питаясь свежей травой 
                  летом и сеном с наших полей зимой. Такое кормление придаёт молоку 
                  особый вкус и аромат, который невозможно получить при стойловом содержании.
                </p>
                <div className="flex flex-wrap gap-3 mb-8">
                  <span className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 shadow-sm">Молоко</span>
                  <span className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 shadow-sm">Творог</span>
                  <span className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 shadow-sm">Сметана</span>
                  <span className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 shadow-sm">Сыр</span>
                  <span className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 shadow-sm">Масло</span>
                </div>
                <Link
                  href="/#catalog"
                  className="inline-flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 transition-colors"
                >
                  Молочные продукты
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Преимущества</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4">
                Почему выбирают нас
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="relative group">
                <div className="absolute inset-0 bg-green-600 rounded-2xl transform rotate-1 group-hover:rotate-0 transition-transform"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">🌱</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">100% натурально</h3>
                  <p className="text-gray-600 text-sm">
                    Никаких консервантов, красителей и искусственных добавок. 
                    Только то, что создала природа.
                  </p>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-amber-500 rounded-2xl transform rotate-1 group-hover:rotate-0 transition-transform"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">👨‍👩‍👧‍👦</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Семейное производство</h3>
                  <p className="text-gray-600 text-sm">
                    Мы производим продукты для своих семей и делимся ими с вами. 
                    Каждая партия — с заботой.
                  </p>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-blue-500 rounded-2xl transform rotate-1 group-hover:rotate-0 transition-transform"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">🚚</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Доставка по России</h3>
                  <p className="text-gray-600 text-sm">
                    Доставляем в Москве и области курьером, по России — СДЭК. 
                    Свежесть гарантируем.
                  </p>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-purple-500 rounded-2xl transform rotate-1 group-hover:rotate-0 transition-transform"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">🔬</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Контроль качества</h3>
                  <p className="text-gray-600 text-sm">
                    Каждая партия проходит проверку. Мы не продаём то, 
                    что не стали бы есть сами.
                  </p>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-rose-500 rounded-2xl transform rotate-1 group-hover:rotate-0 transition-transform"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg">
                  <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">❤️</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">С любовью к земле</h3>
                  <p className="text-gray-600 text-sm">
                    Мы бережём природу и используем экологичные методы 
                    производства без вреда для окружающей среды.
                  </p>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-teal-500 rounded-2xl transform rotate-1 group-hover:rotate-0 transition-transform"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-lg">
                  <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">🏆</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Проверенный производитель</h3>
                  <p className="text-gray-600 text-sm">
                    Более 20 лет на рынке. Тысячи довольных клиентов. 
                    Рейтинг 4.9 из 5.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Photo Gallery */}
        <section className="py-20 bg-gray-100">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Галерея</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4">
                Наше хозяйство
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="relative h-48 md:h-64 rounded-xl overflow-hidden group">
                <Image
                  src="/images/beekeeper.png"
                  alt="Пасека хозяйства"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="relative h-48 md:h-64 rounded-xl overflow-hidden group">
                <Image
                  src="/images/russian-stove.png"
                  alt="Русская печь для хлеба"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="relative h-48 md:h-64 rounded-xl overflow-hidden group">
                <Image
                  src="/images/vegetables-fresh.png"
                  alt="Свежие овощи с огорода"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="relative h-48 md:h-64 rounded-xl overflow-hidden group">
                <Image
                  src="/images/village-house.png"
                  alt="Усадьба хозяйства"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Family Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/family-farm.png"
                  alt="Семейное фермерское хозяйство"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Наша история</span>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-6">
                  Семейное дело — традиции и преемственность
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  История нашего хозяйства началась с решения вернуться к традиционному 
                  образу жизни — жить на земле, растить детей в здоровой среде, 
                  производить настоящую еду. Сегодня наше хозяйство — это не только 
                  производство продуктов, но и образ жизни, философия возвращения к истокам.
                </p>
                <p className="text-lg text-gray-600 mb-8">
                  Мы работаем всей семьёй. Дети помогают на пасеке и в поле, 
                  учатся понимать землю и ценить натуральные продукты. Это знание 
                  и любовь к делу мы передаём следующим поколениям.
                </p>
                <Link
                  href="/contacts"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors"
                >
                  Связаться с нами
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-green-600 via-green-500 to-emerald-500 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Попробуйте настоящую еду
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-10">
              Закажите свежие фермерские продукты прямо сейчас. 
              Доставка по Москве и области, отправка по всей России.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/#catalog"
                className="px-8 py-4 bg-white text-green-600 font-semibold rounded-xl hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
              >
                Перейти в каталог
              </Link>
              <Link
                href="/contacts"
                className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
              >
                Контакты
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
