import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const siteTitle =
  'Visaopsi | Gestão de agenda, pacientes e cobranças para psicólogos autônomos'
const siteDescription =
  'Agenda, pacientes e cobrança por sessão em um só lugar. Programa de acesso antecipado para psicólogos parceiros: 30 dias grátis.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://visaopsi.com.br'),
  title: siteTitle,
  description: siteDescription,
  verification: {
    google: 'SN9qLvhe9WuBXWP0Q91-hQYrdLT5sBR35f1-inGAnEg',
  },
  other: {
    'geo.region': 'BR',
    'geo.placename': 'Brasil',
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Visaopsi',
    images: [
      {
        url: '/psicologa-consultorio.png',
        width: 1200,
        height: 630,
        alt: 'Visaopsi: gestão para o consultório do psicólogo autônomo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/psicologa-consultorio.png'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`light ${inter.variable} ${geistMono.variable} bg-background`}
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
