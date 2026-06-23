import { NextRequest, NextResponse } from 'next/server'
import { getAvailableSlots } from '@/lib/calendar'

function todaySaoPaulo(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
}

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date') ?? ''

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'invalid_date' }, { status: 400 })
  }

  if (date < todaySaoPaulo()) {
    return NextResponse.json({ error: 'past_date' }, { status: 400 })
  }

  // getDay() on noon UTC avoids off-by-one at midnight boundaries
  const dow = new Date(`${date}T12:00:00Z`).getDay()
  if (dow === 0 || dow === 6) {
    return NextResponse.json({ error: 'weekend' }, { status: 400 })
  }

  try {
    const slots = await getAvailableSlots(date)
    return NextResponse.json({ slots })
  } catch (err) {
    console.error('[api/slots]', err)
    return NextResponse.json({ error: 'calendar_error' }, { status: 502 })
  }
}
