import { NextResponse } from 'next/server'
import { appendLeadParcial, updateLeadSurvey } from '@/lib/sheets'

export async function POST(request: Request) {
  const payload = await request.json()
  let { rowNumber } = payload

  try {
    if (!rowNumber) {
      rowNumber = await appendLeadParcial({
        lead: payload.lead,
        respostas: payload.respostas,
        diagnostico: payload.diagnostico,
        origem: payload.origem,
      })
    }

    await updateLeadSurvey(rowNumber, {
      pesquisa: payload.pesquisa,
      querParticipar: payload.querParticipar,
      contactPreference: payload.contactPreference,
      meetLink: payload.meetLink ?? '',
    })
  } catch (error) {
    console.error('[api/diagnostico] erro:', error)
    return NextResponse.json(
      { ok: false, error: 'Não foi possível salvar o diagnóstico.' },
      { status: 502 },
    )
  }

  return NextResponse.json({ ok: true })
}
