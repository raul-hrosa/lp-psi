import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FAQ } from './faq.ts'
import { dadosEstruturados } from './seo.ts'

const SITE = 'https://visaopsi.com.br'
const grafo = dadosEstruturados(SITE)['@graph'] as Record<string, unknown>[]
const tipo = (t: string) => grafo.find((n) => n['@type'] === t)

test('o grafo declara organização, site, aplicativo e perguntas frequentes', () => {
  for (const t of ['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage'])
    assert.ok(tipo(t), `falta ${t}`)
})

test('o logo e a URL usam o endereço do site informado', () => {
  const org = tipo('Organization') as Record<string, string>
  assert.equal(org.url, SITE)
  assert.equal(org.logo, `${SITE}/icon-512.png`)
})

test('o aplicativo é gratuito só no programa e não inventa avaliações', () => {
  const app = tipo('SoftwareApplication') as Record<string, unknown>
  const json = JSON.stringify(app)
  assert.equal(app.applicationCategory, 'BusinessApplication')
  assert.ok(!json.includes('aggregateRating') && !json.includes('review'))
  const oferta = app.offers as Record<string, string>
  assert.equal(oferta.price, '0')
  assert.equal(oferta.priceCurrency, 'BRL')
  assert.match(oferta.description, /30 dias/)
})

test('as perguntas do schema são exatamente as exibidas na página', () => {
  const faq = tipo('FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
  assert.deepEqual(
    faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]),
    FAQ.map((q) => [q.pergunta, q.resposta]),
  )
})

test('a página tem perguntas e todas têm resposta', () => {
  assert.ok(FAQ.length >= 5)
  for (const q of FAQ) assert.ok(q.pergunta.trim() && q.resposta.trim())
})
