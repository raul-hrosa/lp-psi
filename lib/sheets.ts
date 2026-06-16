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
  querParticipar: string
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
  const { lead, respostas, diagnostico, pesquisa, querParticipar, origem } = payload

  const row = [
    new Date().toISOString(),           // A createdAt
    lead.nome,                          // B nome
    lead.email,                         // C email
    lead.whatsapp,                      // D whatsapp
    respostas.meta ?? '',               // E metaFinanceira
    respostas.pacientes ?? '',          // F pacientesAtivos
    respostas.valorSessao ?? '',        // G valorSessao
    respostas.exclusividade ?? '',      // H exclusividade
    respostas.captacao ?? '',           // I captacao
    respostas.dificuldade ?? '',        // J dificuldade
    respostas.instagram ?? '',          // K instagram
    respostas.objetivo ?? '',           // L objetivo
    diagnostico.nota,                   // M nota
    diagnostico.gargalo,                // N gargalo
    diagnostico.atual,                  // O faturamentoAtual
    diagnostico.pacientesNecessarios,   // P pacientesNecessarios
    pesquisa.funcionalidade.join(', '), // Q funcionalidadesDesejadas
    pesquisa.preco,                     // R precoAceitavel
    pesquisa.problema,                  // S textoLivre
    origem.utm_source,                  // T utm_source
    origem.utm_medium,                  // U utm_medium
    origem.utm_campaign,                // V utm_campaign
    origem.referrer,                    // W referrer
    querParticipar,                     // X querParticipar
  ]

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'A:X',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}
