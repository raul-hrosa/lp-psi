import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enviarCandidatura } from './parceria-server.ts'
import { paraPayload, type Candidatura } from './parceria.ts'

const valida: Candidatura = {
  nome: 'Helena Souza',
  email: 'helena@exemplo.com',
  whatsapp: '(11) 98765-4321',
  crp: '06/123456',
  tempoAtuacao: '2-a-5',
  formato: 'online',
  dificuldade: '',
  website: '',
}

function fetchFalso(resposta: Partial<Response> | Error) {
  const chamadas: { url: string; init: RequestInit }[] = []
  const fn = (async (url: string, init: RequestInit) => {
    chamadas.push({ url, init })
    if (resposta instanceof Error) throw resposta
    return resposta
  }) as unknown as typeof fetch
  return { fn, chamadas }
}

const MSG_FALHA = 'Não foi possível enviar agora. Tente novamente em instantes.'

test('entrada que não é objeto é recusada sem chamar o endpoint', async () => {
  const f = fetchFalso({ ok: true })
  const r = await enviarCandidatura('texto', { endpoint: 'http://x', apiKey: 'k', fetchImpl: f.fn })
  assert.equal(r.status, 400)
  assert.equal(r.body.ok, false)
  assert.equal(f.chamadas.length, 0)
})

test('entrada inválida é recusada sem chamar o endpoint', async () => {
  const f = fetchFalso({ ok: true })
  const r = await enviarCandidatura(
    { ...valida, email: 'x' },
    { endpoint: 'http://x', apiKey: 'k', fetchImpl: f.fn },
  )
  assert.equal(r.status, 400)
  assert.equal(f.chamadas.length, 0)
})

test('campo-isca preenchido finge sucesso e não chama o endpoint', async () => {
  const f = fetchFalso({ ok: true })
  const r = await enviarCandidatura(
    { ...valida, website: 'http://spam' },
    { endpoint: 'http://x', apiKey: 'k', fetchImpl: f.fn },
  )
  assert.equal(r.status, 200)
  assert.equal(r.body.ok, true)
  assert.equal(f.chamadas.length, 0)
})

test('sem endpoint configurado responde 503', async () => {
  const r = await enviarCandidatura(valida, {})
  assert.equal(r.status, 503)
  assert.equal(r.body.message, 'Inscrições ainda não estão abertas.')
})

test('candidatura válida é enviada por POST em JSON', async () => {
  const f = fetchFalso({ ok: true })
  const r = await enviarCandidatura(valida, { endpoint: 'http://x/api', apiKey: 'segredo', fetchImpl: f.fn })
  assert.equal(r.status, 200)
  assert.equal(f.chamadas.length, 1)
  const { url, init } = f.chamadas[0]
  assert.equal(url, 'http://x/api')
  assert.equal(init.method, 'POST')
  const h = init.headers as Record<string, string>
  assert.equal(h['content-type'], 'application/json')
  assert.equal(h['x-partner-key'], 'segredo')
  assert.equal('origin' in h, false)
  assert.equal(init.body, JSON.stringify(paraPayload(valida)))
})

test('resposta de erro do endpoint vira 502 com mensagem genérica', async () => {
  const f = fetchFalso({ ok: false, status: 500 })
  const r = await enviarCandidatura(valida, { endpoint: 'http://x', apiKey: 'k', fetchImpl: f.fn })
  assert.equal(r.status, 502)
  assert.equal(r.body.message, MSG_FALHA)
})

test('falha de rede vira 502 sem vazar o texto do erro', async () => {
  const f = fetchFalso(new Error('ECONNREFUSED 10.0.0.5'))
  const r = await enviarCandidatura(valida, { endpoint: 'http://x', apiKey: 'k', fetchImpl: f.fn })
  assert.equal(r.status, 502)
  assert.equal(r.body.message, MSG_FALHA)
  assert.equal(JSON.stringify(r.body).includes('ECONNREFUSED'), false)
})

test('endpoint sem chave configurada responde 503 e não chama a API', async () => {
  const f = fetchFalso({ ok: true })
  const r = await enviarCandidatura(valida, { endpoint: 'http://x', fetchImpl: f.fn })
  assert.equal(r.status, 503)
  assert.equal(f.chamadas.length, 0)
})

test('401 da API vira 502 genérico sem expor a causa', async () => {
  const f = fetchFalso({ ok: false, status: 401 })
  const r = await enviarCandidatura(valida, { endpoint: 'http://x', apiKey: 'k', fetchImpl: f.fn })
  assert.equal(r.status, 502)
  assert.equal(r.body.message, MSG_FALHA)
})
