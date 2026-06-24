import { NextResponse } from 'next/server'
import { appendLead } from '@/lib/sheets'
import { criarLembreteWhatsApp } from '@/lib/calendar'

export async function POST(request: Request) {
  const payload = await request.json()

  try {
    await appendLead(payload)
  } catch (error) {
    console.error('[api/diagnostico] erro:', error)
    return NextResponse.json(
      { ok: false, error: 'Não foi possível salvar o diagnóstico.' },
      { status: 502 },
    )
  }

  if (payload.contactPreference === 'whatsapp' && payload.lead) {
    criarLembreteWhatsApp({
      nome: payload.lead.nome,
      email: payload.lead.email,
      whatsapp: payload.lead.whatsapp,
    }).catch((err) => console.error('[api/diagnostico] lembrete WhatsApp falhou:', err))
  }

  return NextResponse.json({ ok: true })
}
