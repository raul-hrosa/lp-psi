import { NextResponse } from 'next/server'
import { appendLead } from '@/lib/sheets'

export async function POST(request: Request) {
  const payload = await request.json()

  try {
    await appendLead(payload)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[api/diagnostico] erro ao salvar no Sheets:', error)
    return NextResponse.json(
      { ok: false, error: 'Não foi possível salvar o diagnóstico.' },
      { status: 502 },
    )
  }
}
