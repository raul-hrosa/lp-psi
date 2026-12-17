import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Visaopsi',
    short_name: 'Visaopsi',
    description: 'Gestão de agenda, pacientes e cobranças para psicólogos autônomos.',
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6FBF8',
    theme_color: '#145C43',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
