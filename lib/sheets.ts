import { google } from 'googleapis'
import {
  opcoesFuncionalidade,
  opcoesMainPriority,
  opcoesPreco,
  perguntas,
  type Diagnostico,
  type Respostas,
} from '@/lib/diagnostico'
import type { OrigemTrafego } from '@/lib/trafego'

function rotulo(opcoes: { valor: string; rotulo: string }[], valor: string): string {
  return opcoes.find((o) => o.valor === valor)?.rotulo ?? valor
}

function rotulosMultiplos(id: string, valor: string): string {
  const opcoes = perguntas.find((p) => p.id === id)?.opcoes ?? []
  return valor
    .split(',')
    .filter(Boolean)
    .map((v) => opcoes.find((o) => o.valor === v)?.rotulo ?? v)
    .join(', ')
}

function rotuloUnico(id: string, valor: string): string {
  const opcoes = perguntas.find((p) => p.id === id)?.opcoes ?? []
  return opcoes.find((o) => o.valor === valor)?.rotulo ?? valor
}

type Pesquisa = {
  funcionalidade: string[]
  preco: string
  mainPriority: string
  mainChallenge: string
}

export type LeadPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: Pesquisa
  querParticipar: string
  contactPreference: string
  meetLink: string
  origem: OrigemTrafego
}

export async function appendLead(payload: LeadPayload): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEETS_ID
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const privateKey = process.env.GOOGLE_PRIVATE_KEY

  if (!sheetId || !email || !privateKey) {
    throw new Error(
      'Variáveis de ambiente ausentes: GOOGLE_SHEETS_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY',
    )
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: email,
      private_key: privateKey.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const { lead, respostas, diagnostico, pesquisa, querParticipar, contactPreference, meetLink, origem } = payload

  const row = [
    new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', hour12: false, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }), // A createdAt
    lead.nome,                          // B nome
    lead.email,                         // C email
    lead.whatsapp,                      // D whatsapp
    respostas.meta ?? '',               // E metaFinanceira
    respostas.atendimentos ?? '',       // F atendimentosMensais
    respostas.valorSessao ?? '',        // G valorSessao
    rotuloUnico('exclusividade', respostas.exclusividade ?? ''),   // H exclusividade
    rotulosMultiplos('captacao', respostas.captacao ?? ''),        // I captacao
    rotulosMultiplos('dificuldade', respostas.dificuldade ?? '').replace('Outro', `Outro: ${respostas.dificuldadeOutro ?? ''}`).trim(), // J dificuldade
    rotuloUnico('instagram', respostas.instagram ?? ''),           // K instagram
    rotuloUnico('objetivo', respostas.objetivo ?? ''),             // L objetivo
    diagnostico.nota,                   // M nota
    diagnostico.gargalo,                // N gargalo
    diagnostico.atual,                  // O faturamentoAtual
    diagnostico.atendimentosNecessarios, // P atendimentosNecessarios
    pesquisa.funcionalidade.map((v) => rotulo(opcoesFuncionalidade, v)).join(', '), // Q funcionalidadesDesejadas
    rotulo(opcoesPreco, pesquisa.preco),                                           // R precoAceitavel
    pesquisa.mainChallenge,             // S mainChallenge
    origem.utm_source,                  // T utm_source
    origem.utm_medium,                  // U utm_medium
    origem.utm_campaign,                // V utm_campaign
    origem.referrer,                    // W referrer
    querParticipar,                     // X querParticipar
    contactPreference,                  // Y contactPreference
    rotulo(opcoesMainPriority, pesquisa.mainPriority), // Z mainPriority
    meetLink,                           // AA meetLink
    rotuloUnico('tempoProfissao', respostas.tempoProfissao ?? ''), // AB tempoProfissao
  ]

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'A1',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}
