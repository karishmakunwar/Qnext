import './globals.css';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { SITE, SITE_KEYWORDS, getSiteJsonLd } from '@/lib/seo';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = SITE.url;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Qnext — Smart QR Queue & Virtual Token System for Businesses',
    template: '%s | Qnext',
  },
  description: SITE.description,
  keywords: SITE_KEYWORDS,
  applicationName: SITE.name,
  authors: [{ name: SITE.legalName, url: SITE_URL }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  category: 'Business Software',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  alternates: {
    canonical: '/',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE.name,
    locale: 'en_IN',
    title: 'Qnext — Smart QR Queue & Virtual Token System for Businesses',
    description: SITE.description,
    images: [
      {
        url: '/allbusiness.jpeg',
        width: 1200,
        height: 630,
        alt: 'Qnext — Smart QR Queue for Clinics, Salons, Cafes & Service Centers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Qnext — Smart QR Queue & Virtual Token System',
    description:
      'Replace physical waiting lines with smart QR tokens. Zero app install for customers.',
    images: ['/allbusiness.jpeg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({ children }) {
  const siteJsonLd = getSiteJsonLd();

  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans min-h-screen bg-slate-50 antialiased selection:bg-blue-500 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <main className="min-h-screen flex flex-col">
          {children}
        </main>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
