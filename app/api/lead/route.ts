import { NextResponse } from 'next/server'
import { appendLeadParcial } from '@/lib/sheets'

export async function POST(request: Request) {
  const payload = await request.json()

  try {
    const rowNumber = await appendLeadParcial(payload)
    return NextResponse.json({ ok: true, rowNumber })
  } catch (error) {
    console.error('[api/lead] erro:', error)
    return NextResponse.json(
      { ok: false, error: 'Não foi possível salvar o lead.' },
      { status: 502 },
    )
  }
}
