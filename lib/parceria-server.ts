import {
  paraPayload,
  validarCandidatura,
  type Candidatura,
} from './parceria.ts'

export type Resultado = {
  status: 200 | 400 | 502 | 503
  body: { ok: boolean; message?: string }
}

const MSG_FALHA = 'Não foi possível enviar agora. Tente novamente em instantes.'

function texto(v: unknown): string {
  return typeof v === 'string' ? v : ''
}

function normalizar(entrada: unknown): Candidatura | null {
  if (typeof entrada !== 'object' || entrada === null) return null
  const e = entrada as Record<string, unknown>
  return {
    nome: texto(e.nome),
    email: texto(e.email),
    whatsapp: texto(e.whatsapp),
    crp: texto(e.crp),
    tempoAtuacao: texto(e.tempoAtuacao) as Candidatura['tempoAtuacao'],
    formato: texto(e.formato) as Candidatura['formato'],
    dificuldade: texto(e.dificuldade),
    website: texto(e.website),
  }
}

export async function enviarCandidatura(
  entrada: unknown,
  opcoes: { endpoint?: string; apiKey?: string; fetchImpl?: typeof fetch },
): Promise<Resultado> {
  const c = normalizar(entrada)
  if (!c || Object.keys(validarCandidatura(c)).length > 0) {
    return {
      status: 400,
      body: { ok: false, message: 'Confira os campos e tente novamente.' },
    }
  }
  // Campo-isca preenchido: robô. Finge sucesso e descarta.
  if (c.website.trim() !== '') return { status: 200, body: { ok: true } }

  if (!opcoes.endpoint || !opcoes.apiKey) {
    return {
      status: 503,
      body: { ok: false, message: 'Inscrições ainda não estão abertas.' },
    }
  }

  try {
    const resposta = await (opcoes.fetchImpl ?? fetch)(opcoes.endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-partner-key': opcoes.apiKey,
      },
      body: JSON.stringify(paraPayload(c)),
      signal: AbortSignal.timeout(10_000),
    })
    if (!resposta.ok)
      return { status: 502, body: { ok: false, message: MSG_FALHA } }
    return { status: 200, body: { ok: true } }
  } catch {
    return { status: 502, body: { ok: false, message: MSG_FALHA } }
  }
}
