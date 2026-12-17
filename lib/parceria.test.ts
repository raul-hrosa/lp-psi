import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  validarCandidatura,
  mascararCrp,
  paraPayload,
  type Candidatura,
} from './parceria.ts'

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

test('candidatura válida não tem erros', () => {
  assert.deepEqual(validarCandidatura(valida), {})
})

test('nome com 3 letras é aceito', () => {
  assert.equal(validarCandidatura({ ...valida, nome: 'Ana' }).nome, undefined)
})

test('nome com 2 letras é recusado', () => {
  assert.equal(
    validarCandidatura({ ...valida, nome: 'An' }).nome,
    'Informe seu nome completo, sem números.',
  )
})

test('e-mail incompleto é recusado', () => {
  assert.ok(validarCandidatura({ ...valida, email: 'helena@' }).email)
})

test('WhatsApp incompleto é recusado', () => {
  assert.ok(validarCandidatura({ ...valida, whatsapp: '(11) 9876-43' }).whatsapp)
})

test('CRP fora do formato é recusado', () => {
  assert.ok(validarCandidatura({ ...valida, crp: '6/12' }).crp)
})

test('dificuldade com 1001 caracteres é recusada e com 1000 é aceita', () => {
  assert.ok(
    validarCandidatura({ ...valida, dificuldade: 'a'.repeat(1001) }).dificuldade,
  )
  assert.equal(
    validarCandidatura({ ...valida, dificuldade: 'a'.repeat(1000) }).dificuldade,
    undefined,
  )
})

test('mascararCrp formata, limita e ignora letras', () => {
  assert.equal(mascararCrp('06123456'), '06/123456')
  assert.equal(mascararCrp('0612'), '06/12')
  assert.equal(mascararCrp('abc06/12x3'), '06/123')
  assert.equal(mascararCrp('0612345678'), '06/123456')
})

test('paraPayload envia telefone só com dígitos, origem e o campo-isca vazio', () => {
  const payload = paraPayload({ ...valida, dificuldade: 'Cobranças' })
  assert.deepEqual(payload, {
    name: 'Helena Souza',
    email: 'helena@exemplo.com',
    phone: '11987654321',
    crp: '06/123456',
    experience: '2-a-5',
    format: 'online',
    challenge: 'Cobranças',
    source: 'landing',
    website: '',
  })
})

test('tempo de atuação e formato fora das opções são recusados', () => {
  const e = validarCandidatura({
    ...valida,
    tempoAtuacao: 'qualquer' as Candidatura['tempoAtuacao'],
    formato: '<script>' as Candidatura['formato'],
  })
  assert.ok(e.tempoAtuacao)
  assert.ok(e.formato)
})

test('nome com dígitos é recusado', () => {
  assert.ok(validarCandidatura({ ...valida, nome: 'Ana 2 Souza' }).nome)
})

test('nome com mais de 120 caracteres é recusado e com 120 é aceito', () => {
  assert.ok(validarCandidatura({ ...valida, nome: 'a'.repeat(121) }).nome)
  assert.equal(validarCandidatura({ ...valida, nome: 'a'.repeat(120) }).nome, undefined)
})
