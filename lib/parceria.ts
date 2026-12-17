export type TempoAtuacao = 'ate-2' | '2-a-5' | 'mais-de-5'
export type Formato = 'online-e-presencial' | 'online' | 'presencial'

export type Candidatura = {
  nome: string
  email: string
  whatsapp: string
  crp: string
  tempoAtuacao: TempoAtuacao
  formato: Formato
  dificuldade: string
  /** Campo-isca: pessoas não o veem, robôs preenchem. */
  website: string
}

export type Erros = Partial<Record<keyof Candidatura, string>>

const TEMPOS: TempoAtuacao[] = ['ate-2', '2-a-5', 'mais-de-5']
const FORMATOS: Formato[] = ['online-e-presencial', 'online', 'presencial']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CRP = /^\d{2}\/\d{4,6}$/

export function validarCandidatura(c: Candidatura): Erros {
  const erros: Erros = {}
  const nome = c.nome.trim()
  if (nome.length < 3 || nome.length > 120 || /\d/.test(nome))
    erros.nome = 'Informe seu nome completo, sem números.'
  if (!EMAIL.test(c.email.trim())) erros.email = 'Informe um e-mail válido.'
  const digitos = c.whatsapp.replace(/\D/g, '')
  if (digitos.length < 10 || digitos.length > 11)
    erros.whatsapp = 'Informe um WhatsApp com DDD.'
  if (!CRP.test(c.crp.trim())) erros.crp = 'Informe o CRP no formato 06/123456.'
  if (!TEMPOS.includes(c.tempoAtuacao))
    erros.tempoAtuacao = 'Escolha uma das opções.'
  if (!FORMATOS.includes(c.formato)) erros.formato = 'Escolha uma das opções.'
  if (c.dificuldade.length > 1000)
    erros.dificuldade = 'Use até 1000 caracteres.'
  return erros
}

export function mascararCrp(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 8)
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`
}

// Único ponto que conhece o contrato do endpoint
// (POST /api/v1/public/partner-applications). `website` é o campo-isca e vai vazio.
export function paraPayload(c: Candidatura): Record<string, string> {
  return {
    name: c.nome.trim(),
    email: c.email.trim(),
    phone: c.whatsapp.replace(/\D/g, ''),
    crp: c.crp.trim(),
    experience: c.tempoAtuacao,
    format: c.formato,
    challenge: c.dificuldade.trim(),
    source: 'landing',
    website: '',
  }
}
