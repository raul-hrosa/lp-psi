import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const payload = await request.json()
  const webhookUrl = process.env.DIAGNOSTICO_WEBHOOK_URL

  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        error: 'DIAGNOSTICO_WEBHOOK_URL nao configurada.',
      },
      { status: 500 },
    )
  }

  const resposta = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!resposta.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Nao foi possivel salvar o diagnostico externamente.',
      },
      { status: 502 },
    )
  }

  return NextResponse.json({ ok: true })
}
