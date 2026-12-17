import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Datas fixas: o Google ignora lastmod que muda a cada requisição.
// Atualize quando o conteúdo da página mudar de fato.
const ATUALIZADO_EM = new Date('2026-12-17')

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: ATUALIZADO_EM, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/politica-de-privacidade`, lastModified: ATUALIZADO_EM, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/termos-de-uso`, lastModified: ATUALIZADO_EM, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
