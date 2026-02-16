import { Metadata } from 'next'
import { db } from '@/lib/db'

export async function generateMetadata(): Promise<Metadata> {
  const page = await db.staticPage.findUnique({
    where: { slug: 'faq' },
  })

  return {
    title: page?.metaTitle || 'Часто задаваемые вопросы',
    description: page?.metaDescription || 'Ответы на частые вопросы о фермерских продуктах',
    keywords: page?.keywords,
    openGraph: {
      title: page?.metaTitle || 'FAQ',
      description: page?.metaDescription || '',
      type: 'website',
    },
  }
}

// FAQ Schema для SEO
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Почему ваш хлеб такой дорогой?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Наш хлеб стоит дороже магазинного, потому что мы используем только цельнозерновую муку собственного помола, печём в настоящей русской печи на природной закваске без дрожжей. Никаких улучшителей муки и консервантов.',
      },
    },
    {
      '@type': 'Question',
      name: 'Правда ли, что ваш хлеб без дрожжей?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Да, наш хлеб печётся на природной закваске — смеси муки и воды, в которой развиваются дикие дрожжи и молочнокислые бактерии. Это традиционный способ хлебопечения.',
      },
    },
    {
      '@type': 'Question',
      name: 'Какой срок годности у ваших продуктов?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Наши продукты не содержат консервантов. Хлеб хранится 2-3 дня при комнатной температуре, молоко — 2-3 дня в холодильнике, мёд — неограниченно при правильном хранении.',
      },
    },
    {
      '@type': 'Question',
      name: 'Доставляете ли вы в другие города?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Да, мы доставляем заказы транспортной компанией СДЭК по всей России. Стоимость доставки рассчитывается автоматически при оформлении заказа.',
      },
    },
  ],
}

export default async function FaqPage() {
  const page = await db.staticPage.findUnique({
    where: { slug: 'faq' },
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-br from-green-600 via-green-500 to-emerald-500 text-white py-16">
          <div className="container mx-auto px-4">
            <nav className="text-sm mb-6 opacity-80">
              <a href="/" className="hover:underline">Главная</a>
              <span className="mx-2">/</span>
              <span>FAQ</span>
            </nav>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Часто задаваемые вопросы
            </h1>
            <p className="text-xl opacity-90 max-w-2xl">
              Ответы на популярные вопросы о нашей продукции и условиях заказа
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
                <h2>О продукции</h2>
                
                <h3>Почему ваш хлеб такой дорогой?</h3>
                <p>Наш хлеб стоит дороже магазинного по нескольким причинам: цельнозерновая мука собственного помола, выпечка в русской печи, природная закваска, никаких улучшителей и консервантов.</p>
                
                <h3>Правда ли, что ваш хлеб без дрожжей?</h3>
                <p>Да, наш хлеб печётся на природной закваске без промышленных дрожжей.</p>
                
                <h2>О заказе и доставке</h2>
                
                <h3>Как сделать заказ?</h3>
                <p>Заказ можно сделать через сайт, по телефону +7 (495) 150-00-00 или в мессенджерах.</p>
                
                <h3>Доставляете ли вы в другие города?</h3>
                <p>Да, доставляем СДЭКом по всей России.</p>
              </div>
            )}
          </article>
        </main>
      </div>
    </>
  )
}
