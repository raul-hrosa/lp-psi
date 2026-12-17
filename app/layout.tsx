import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://visaopsi.com.br'
const siteTitle = 'Visaopsi | Agenda, pacientes e cobranças para psicólogos'
const siteDescription =
  'Sistema de gestão para psicólogos autônomos: agenda com atendimentos recorrentes, pacientes e cobrança por sessão. Programa de parceiros: 30 dias grátis.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: siteTitle, template: '%s | Visaopsi' },
  description: siteDescription,
  applicationName: 'Visaopsi',
  category: 'business',
  alternates: { canonical: '/', languages: { 'pt-BR': '/' } },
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
  verification: {
    google: 'SN9qLvhe9WuBXWP0Q91-hQYrdLT5sBR35f1-inGAnEg',
  },
  other: {
    'geo.region': 'BR',
    'geo.placename': 'Brasil',
  },
  // Ícones e imagens de compartilhamento vêm dos arquivos em app/
  // (icon.svg, favicon.ico, apple-icon.png, opengraph-image.png, twitter-image.png).
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: '/',
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Visaopsi',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#145C43',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`light ${inter.variable} bg-background`}>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
