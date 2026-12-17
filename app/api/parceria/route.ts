import { enviarCandidatura } from '@/lib/parceria-server'

export async function POST(req: Request) {
  let corpo: unknown
  try {
    corpo = await req.json()
  } catch {
    return Response.json(
      { ok: false, message: 'Confira os campos e tente novamente.' },
      { status: 400 },
    )
  }
  const { status, body } = await enviarCandidatura(corpo, {
    endpoint: process.env.PARCERIA_API_URL,
    apiKey: process.env.PARCERIA_API_KEY,
  })
  return Response.json(body, { status })
}
