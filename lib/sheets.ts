import { google } from 'googleapis'
import type { Diagnostico, Respostas } from '@/lib/diagnostico'
import type { OrigemTrafego } from '@/lib/trafego'

type Pesquisa = {
  funcionalidade: string[]
  preco: string
  problema: string
}

export type LeadPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: Pesquisa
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
  const { lead, respostas, diagnostico, pesquisa, origem } = payload

  const row = [
    new Date().toISOString(),           // createdAt
    lead.nome,                          // nome
    lead.email,                         // email
    lead.whatsapp,                      // whatsapp
    respostas.meta ?? '',               // metaFinanceira
    respostas.pacientes ?? '',          // pacientesAtivos
    respostas.valorSessao ?? '',        // valorSessao
    respostas.exclusividade ?? '',      // exclusividade
    respostas.captacao ?? '',           // captacao
    respostas.dificuldade ?? '',        // dificuldade
    respostas.instagram ?? '',          // instagram
    respostas.objetivo ?? '',           // objetivo
    diagnostico.nota,                   // nota
    diagnostico.gargalo,                // gargalo
    diagnostico.atual,                  // faturamentoAtual
    diagnostico.pacientesNecessarios,   // pacientesNecessarios
    pesquisa.funcionalidade.join(', '), // funcionalidadesDesejadas
    pesquisa.preco,                     // precoAceitavel
    pesquisa.problema,                  // textoLivre
    origem.utm_source,                  // utm_source
    origem.utm_medium,                  // utm_medium
    origem.utm_campaign,                // utm_campaign
    origem.referrer,                    // referrer
  ]

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'A:W',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}
