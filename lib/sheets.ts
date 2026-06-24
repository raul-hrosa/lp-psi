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

function makeSheets() {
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

  return { sheets: google.sheets({ version: 'v4', auth }), sheetId }
}

export type LeadParcialPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  origem: OrigemTrafego
}

export type SurveyPayload = {
  pesquisa: { funcionalidade: string[]; preco: string; mainPriority: string; mainChallenge: string }
  querParticipar: string
  contactPreference: string
  meetLink: string
}

export async function appendLeadParcial(payload: LeadParcialPayload): Promise<number> {
  const { sheets, sheetId } = makeSheets()
  const { lead, respostas, diagnostico, origem } = payload

  const row = [
    new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', hour12: false, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }), // A createdAt
    lead.nome,                                                        // B nome
    lead.email,                                                       // C email
    lead.whatsapp,                                                    // D whatsapp
    respostas.meta ?? '',                                             // E metaFinanceira
    respostas.atendimentos ?? '',                                     // F atendimentosMensais
    respostas.valorSessao ?? '',                                      // G valorSessao
    rotuloUnico('exclusividade', respostas.exclusividade ?? ''),      // H exclusividade
    rotulosMultiplos('captacao', respostas.captacao ?? ''),           // I captacao
    rotulosMultiplos('dificuldade', respostas.dificuldade ?? '').replace('Outro', `Outro: ${respostas.dificuldadeOutro ?? ''}`).trim(), // J dificuldade
    rotuloUnico('instagram', respostas.instagram ?? ''),              // K instagram
    rotuloUnico('objetivo', respostas.objetivo ?? ''),                // L objetivo
    diagnostico.nota,                                                 // M nota
    diagnostico.gargalo,                                              // N gargalo
    diagnostico.atual,                                                // O faturamentoAtual
    diagnostico.atendimentosNecessarios,                              // P atendimentosNecessarios
    '',                                                               // Q funcionalidadesDesejadas (survey)
    '',                                                               // R precoAceitavel (survey)
    '',                                                               // S mainChallenge (survey)
    origem.utm_source,                                                // T utm_source
    origem.utm_medium,                                                // U utm_medium
    origem.utm_campaign,                                              // V utm_campaign
    origem.referrer,                                                  // W referrer
    '',                                                               // X querParticipar (survey)
    '',                                                               // Y contactPreference (survey)
    '',                                                               // Z mainPriority (survey)
    '',                                                               // AA meetLink (survey)
    rotuloUnico('tempoProfissao', respostas.tempoProfissao ?? ''),    // AB tempoProfissao
  ]

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'A1',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })

  const updatedRange = response.data.updates?.updatedRange ?? ''
  const match = updatedRange.match(/(\d+)$/)
  return match ? parseInt(match[1], 10) : 0
}

export async function updateLeadSurvey(rowNumber: number, payload: SurveyPayload): Promise<void> {
  if (!rowNumber) return
  const { sheets, sheetId } = makeSheets()
  const { pesquisa, querParticipar, contactPreference, meetLink } = payload

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: sheetId,
    requestBody: {
      valueInputOption: 'RAW',
      data: [
        {
          range: `Q${rowNumber}:S${rowNumber}`,
          values: [[
            pesquisa.funcionalidade.map((v) => rotulo(opcoesFuncionalidade, v)).join(', '),
            rotulo(opcoesPreco, pesquisa.preco),
            pesquisa.mainChallenge,
          ]],
        },
        {
          range: `X${rowNumber}:AA${rowNumber}`,
          values: [[
            querParticipar,
            contactPreference,
            rotulo(opcoesMainPriority, pesquisa.mainPriority),
            meetLink,
          ]],
        },
      ],
    },
  })
}
