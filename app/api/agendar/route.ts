import { NextRequest, NextResponse } from 'next/server'
import { getAvailableSlots, criarEventoMeet } from '@/lib/calendar'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)

  const { nome, email, whatsapp, slot } = body ?? {}

  if (
    typeof nome !== 'string' ||
    typeof email !== 'string' ||
    typeof slot?.date !== 'string' ||
    typeof slot?.time !== 'string'
  ) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 })
  }

  try {
    const slots = await getAvailableSlots(slot.date)
    const target = slots.find((s) => s.time === slot.time)

    if (!target?.disponivel) {
      return NextResponse.json({ error: 'slot_unavailable' }, { status: 409 })
    }

    const result = await criarEventoMeet({ nome, email, slot })
    return NextResponse.json(result)
  } catch (err) {
    console.error('[api/agendar]', err)
    return NextResponse.json({ error: 'calendar_error' }, { status: 502 })
  }
}
