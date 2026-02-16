import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://sloboda.ru'),
  title: {
    default: "Слобода — Маркетплейс натуральных продуктов от фермеров",
    template: "%s | Слобода",
  },
  description: "Маркетплейс натуральных фермерских продуктов. Покупайте напрямую у производителей: хлеб на закваске, молочные продукты, мёд, мясо, овощи. Без ГМО и химии. Доставка по России.",
  keywords: [
    "натуральные продукты", 
    "фермерские продукты", 
    "маркетплейс фермеров", 
    "экопродукты", 
    "деревенские продукты",
    "хлеб на закваске",
    "натуральный мёд",
    "фермерское молоко",
    "продукты без ГМО",
    "органические продукты",
    "Слобода",
    "Стерлигов",
  ],
  authors: [{ name: "Слобода" }],
  creator: "Слобода",
  publisher: "Слобода",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "https://sloboda.ru",
    siteName: "Слобода",
    title: "Слобода — Маркетплейс натуральных продуктов от фермеров",
    description: "Покупайте натуральные продукты напрямую у фермеров. Хлеб на закваске, молочные продукты, мёд, мясо без ГМО и химии.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Слобода — Натуральные продукты от фермеров",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Слобода — Маркетплейс натуральных продуктов",
    description: "Покупайте натуральные продукты напрямую у фермеров",
    images: ["/og-image.jpg"],
  },
  alternates: {
    canonical: "https://sloboda.ru",
  },
  verification: {
    google: "google-site-verification-code",
    yandex: "yandex-verification-code",
  },
};

// JSON-LD структурированные данные
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Слобода",
  description: "Маркетплейс натуральных продуктов от фермеров",
  url: "https://sloboda.ru",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://sloboda.ru/?search={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Слобода",
  url: "https://sloboda.ru",
  logo: "https://sloboda.ru/logo.png",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+7-495-150-00-00",
    contactType: "customer service",
    areaServed: "RU",
    availableLanguage: "Russian",
  },
  sameAs: [
    "https://vk.com/sterligov.shop",
    "https://t.me/sterligov_shop",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#16a34a" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
