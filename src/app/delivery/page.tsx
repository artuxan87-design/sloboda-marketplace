import { Metadata } from 'next'
import { db } from '@/lib/db'

export async function generateMetadata(): Promise<Metadata> {
  const page = await db.staticPage.findUnique({
    where: { slug: 'delivery' },
  })

  return {
    title: page?.metaTitle || 'Доставка и оплата',
    description: page?.metaDescription || 'Условия доставки фермерских продуктов Стерлигова',
    keywords: page?.keywords,
    openGraph: {
      title: page?.metaTitle || 'Доставка и оплата',
      description: page?.metaDescription || '',
      type: 'website',
    },
  }
}

export default async function DeliveryPage() {
  const page = await db.staticPage.findUnique({
    where: { slug: 'delivery' },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-br from-green-600 via-green-500 to-emerald-500 text-white py-16">
        <div className="container mx-auto px-4">
          <nav className="text-sm mb-6 opacity-80">
            <a href="/" className="hover:underline">Главная</a>
            <span className="mx-2">/</span>
            <span>Доставка и оплата</span>
          </nav>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">
            Доставка и оплата
          </h1>
          <p className="text-xl opacity-90 max-w-2xl">
            Удобные способы доставки и оплаты для покупателей по всей России
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <article className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 lg:p-12">
          {page?.content ? (
            <div 
              className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-li:text-gray-700"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          ) : (
            <div className="prose prose-lg max-w-none">
              <h2>Способы доставки</h2>
              
              <h3>Самовывоз</h3>
              <p>Вы можете забрать заказ лично в нашем хозяйстве в Истринском районе.</p>
              
              <h3>Курьерская доставка по Москве</h3>
              <p>Доставляем заказы курьером в пределах МКАД и за МКАД до 30 км.</p>
              
              <h3>Доставка СДЭК</h3>
              <p>Доставляем заказы транспортной компанией СДЭК по всей России.</p>
              
              <h2>Способы оплаты</h2>
              <ul>
                <li>Наличные при получении</li>
                <li>Банковская карта</li>
                <li>Онлайн-оплата через ЮKassa</li>
              </ul>
            </div>
          )}
        </article>
      </main>
    </div>
  )
}
