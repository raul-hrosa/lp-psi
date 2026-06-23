# Agendamento por Google Meet — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Google Meet scheduling inside the quiz modal — users who choose Meet pick a 15-min slot (Mon–Fri, 12h–18h) verified against real-time Google Calendar availability, the event is created with a Meet link, and WhatsApp contacts get a calendar reminder instead.

**Architecture:** New `lib/calendar.ts` wraps the Google Calendar API (reusing the existing service account credentials); two new API routes (`/api/slots`, `/api/agendar`) expose it to the frontend; a new `SlotPicker` component handles the date/time UI; `quiz-modal.tsx` gains a new `'agendar'` flow step; `lib/sheets.ts` and `/api/diagnostico` store the Meet link and create the WhatsApp reminder.

**Tech Stack:** Next.js 15 App Router, TypeScript, `googleapis` (already installed), Google Calendar API v3, Tailwind CSS, Lucide icons, shadcn `Button`.

## Global Constraints

- Calendar ID: `f49a0209ebd3a0ba8d3fccdd145a1c74c4314c3b6f27b4def73aef0f68a32f6e@group.calendar.google.com` — used verbatim as `GOOGLE_CALENDAR_ID`
- Timezone: `America/Sao_Paulo` (UTC-3 always — Brazil abolished DST in 2019; safe to use `-03:00` literal)
- Slot duration: exactly 15 minutes
- Slot window: 12:00–18:00 (last slot starts 17:45, ends 18:00); Mon–Fri only
- Service account is already configured via `GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_PRIVATE_KEY` — add `calendar` scope, no new credentials
- `NEXT_PUBLIC_AGENDAMENTO_URL` is removed — all scheduling is now internal
- New env var: `GOOGLE_CALENDAR_ID` (server-side only, no `NEXT_PUBLIC_` prefix)
- All Portuguese copy must match the spec exactly
- Zero TypeScript errors after every task

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `lib/calendar.ts` | Create | Google Calendar auth + `getAvailableSlots`, `criarEventoMeet`, `criarLembreteWhatsApp` |
| `app/api/slots/route.ts` | Create | `GET /api/slots?date=` — validates date, returns slot list |
| `app/api/agendar/route.ts` | Create | `POST /api/agendar` — double-checks slot, creates Meet event |
| `components/slot-picker.tsx` | Create | Self-contained date→time picker UI with confirmation state |
| `components/quiz-modal.tsx` | Modify | New `'agendar'` etapa, remove Ligação + `agendamentoUrl`, wire SlotPicker and meetLink |
| `lib/sheets.ts` | Modify | Add `meetLink: string` to `LeadPayload` + column AB |
| `app/api/diagnostico/route.ts` | Modify | Call `criarLembreteWhatsApp` when `contactPreference === 'whatsapp'` |
| `.env.example` | Modify | Add `GOOGLE_CALENDAR_ID`, remove `NEXT_PUBLIC_AGENDAMENTO_URL` |

---

## Task 1 — `lib/calendar.ts`

**Files:**
- Create: `lib/calendar.ts`

**Interfaces:**
- Consumes: `process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL`, `process.env.GOOGLE_PRIVATE_KEY`, `process.env.GOOGLE_CALENDAR_ID`
- Produces:
  - `getAvailableSlots(date: string): Promise<{ time: string; disponivel: boolean }[]>`
  - `criarEventoMeet(params: { nome: string; email: string; slot: { date: string; time: string } }): Promise<{ meetLink: string; startTime: string }>`
  - `criarLembreteWhatsApp(params: { nome: string; email: string; whatsapp: string }): Promise<void>`

- [ ] **Step 1: Create `lib/calendar.ts`**

```typescript
import { google } from 'googleapis'

const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID!
const TIMEZONE = 'America/Sao_Paulo'
const SLOT_MINUTES = 15
const DAY_START_HOUR = 12
const DAY_END_HOUR = 18

function makeClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/calendar'],
  })
  return google.calendar({ version: 'v3', auth })
}

function addMinutes(localDateTime: string, minutes: number): string {
  // localDateTime is "YYYY-MM-DDTHH:MM:SS" (no tz suffix)
  const d = new Date(localDateTime + '-03:00')
  d.setMinutes(d.getMinutes() + minutes)
  const iso = d.toISOString().replace('Z', '-03:00')
  // Return as local "YYYY-MM-DDTHH:MM:SS"
  return iso.slice(0, 19)
}

function allSlotsForDay(): string[] {
  const slots: string[] = []
  for (let h = DAY_START_HOUR; h < DAY_END_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      slots.push(
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
      )
    }
  }
  return slots
}

export async function getAvailableSlots(
  date: string,
): Promise<{ time: string; disponivel: boolean }[]> {
  const calendar = makeClient()

  const timeMin = `${date}T${String(DAY_START_HOUR).padStart(2, '0')}:00:00-03:00`
  const timeMax = `${date}T${String(DAY_END_HOUR).padStart(2, '0')}:00:00-03:00`

  const { data } = await calendar.freebusy.query({
    requestBody: {
      timeMin,
      timeMax,
      timeZone: TIMEZONE,
      items: [{ id: CALENDAR_ID }],
    },
  })

  const busy = data.calendars?.[CALENDAR_ID]?.busy ?? []

  return allSlotsForDay().map((time) => {
    const slotStart = new Date(`${date}T${time}:00-03:00`)
    const slotEnd = new Date(slotStart.getTime() + SLOT_MINUTES * 60_000)

    const ocupado = busy.some((period) => {
      const s = new Date(period.start!)
      const e = new Date(period.end!)
      return slotStart < e && slotEnd > s
    })

    return { time, disponivel: !ocupado }
  })
}

export async function criarEventoMeet(params: {
  nome: string
  email: string
  slot: { date: string; time: string }
}): Promise<{ meetLink: string; startTime: string }> {
  const calendar = makeClient()
  const { nome, email, slot } = params

  const startLocal = `${slot.date}T${slot.time}:00`
  const endLocal = addMinutes(startLocal, SLOT_MINUTES)

  const { data } = await calendar.events.insert({
    calendarId: CALENDAR_ID,
    conferenceDataVersion: 1,
    requestBody: {
      summary: `Conversa VisaPsi — ${nome}`,
      start: { dateTime: startLocal + '-03:00', timeZone: TIMEZONE },
      end: { dateTime: endLocal + '-03:00', timeZone: TIMEZONE },
      attendees: [{ email }],
      conferenceData: {
        createRequest: {
          requestId: `visapsi-${Date.now()}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
    },
  })

  const meetLink =
    data.conferenceData?.entryPoints?.find(
      (ep) => ep.entryPointType === 'video',
    )?.uri ?? ''

  return { meetLink, startTime: `${startLocal}-03:00` }
}

export async function criarLembreteWhatsApp(params: {
  nome: string
  email: string
  whatsapp: string
}): Promise<void> {
  const calendar = makeClient()
  const { nome, email, whatsapp } = params

  const today = new Date()
    .toLocaleDateString('en-CA', { timeZone: TIMEZONE }) // "YYYY-MM-DD"

  await calendar.events.insert({
    calendarId: CALENDAR_ID,
    requestBody: {
      summary: `WhatsApp — ${nome}`,
      description: `WhatsApp: ${whatsapp}\nEmail: ${email}`,
      start: { date: today },
      end: { date: today },
    },
  })
}
```

- [ ] **Step 2: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: zero errors in `lib/calendar.ts`. (Other files untouched — no new errors.)

- [ ] **Step 3: Add `GOOGLE_CALENDAR_ID` to `.env.local`**

Open `.env.local` and add:
```
GOOGLE_CALENDAR_ID=f49a0209ebd3a0ba8d3fccdd145a1c74c4314c3b6f27b4def73aef0f68a32f6e@group.calendar.google.com
```

- [ ] **Step 4: Commit**

```bash
git add lib/calendar.ts
git commit -m "feat: add Google Calendar integration lib (getAvailableSlots, criarEventoMeet, criarLembreteWhatsApp)"
```

---

## Task 2 — API Routes `/api/slots` and `/api/agendar`

**Files:**
- Create: `app/api/slots/route.ts`
- Create: `app/api/agendar/route.ts`

**Interfaces:**
- Consumes: `getAvailableSlots`, `criarEventoMeet` from `@/lib/calendar` (Task 1)
- Produces:
  - `GET /api/slots?date=YYYY-MM-DD` → `{ slots: { time: string; disponivel: boolean }[] }`
  - `POST /api/agendar` body `{ nome, email, whatsapp, slot: { date, time } }` → `{ meetLink: string; startTime: string }`
  - HTTP 400 for invalid/past/weekend date
  - HTTP 409 when slot is occupied

- [ ] **Step 1: Create `app/api/slots/route.ts`**

```typescript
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
```

- [ ] **Step 2: Create `app/api/agendar/route.ts`**

```typescript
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
```

- [ ] **Step 3: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 4: Verify build**

```bash
npm run build
```

Expected: successful build, two new routes listed (`/api/slots`, `/api/agendar`).

- [ ] **Step 5: Commit**

```bash
git add app/api/slots/route.ts app/api/agendar/route.ts
git commit -m "feat: add /api/slots and /api/agendar endpoints"
```

---

## Task 3 — `components/slot-picker.tsx`

Self-contained client component that handles the full scheduling flow: date selection → time slot loading → confirmation. Calls `/api/slots` and `/api/agendar` directly. Notifies parent only when the user clicks "Continuar" after a successful booking.

**Files:**
- Create: `components/slot-picker.tsx`

**Interfaces:**
- Consumes: `GET /api/slots?date=`, `POST /api/agendar` (Task 2)
- Produces: `onConfirmar(meetLink: string, startTime: string): void` — called when user clicks "Continuar" after confirmed booking

- [ ] **Step 1: Create `components/slot-picker.tsx`**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Check, Loader2, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Slot = { time: string; disponivel: boolean }

export type SlotPickerProps = {
  lead: { nome: string; email: string; whatsapp: string }
  onConfirmar: (meetLink: string, startTime: string) => void
}

const DIAS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MESES_PT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
]

function toDateString(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function proximosDiasUteis(n: number): Date[] {
  const result: Date[] = []
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)
  while (result.length < n) {
    cursor.setDate(cursor.getDate() + 1)
    const dow = cursor.getDay()
    if (dow !== 0 && dow !== 6) result.push(new Date(cursor))
  }
  return result
}

export function SlotPicker({ lead, onConfirmar }: SlotPickerProps) {
  const dias = proximosDiasUteis(14)

  const [dataSelecionada, setDataSelecionada] = useState('')
  const [slotSelecionado, setSlotSelecionado] = useState('')
  const [slots, setSlots] = useState<Slot[]>([])
  const [carregandoSlots, setCarregandoSlots] = useState(false)
  const [agendando, setAgendando] = useState(false)
  const [erro, setErro] = useState('')
  const [confirmado, setConfirmado] = useState(false)
  const [meetLink, setMeetLink] = useState('')
  const [startTime, setStartTime] = useState('')

  useEffect(() => {
    if (!dataSelecionada) return
    setSlotSelecionado('')
    setSlots([])
    setErro('')
    setCarregandoSlots(true)
    fetch(`/api/slots?date=${dataSelecionada}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .catch(() => setErro('Não foi possível carregar os horários. Tente novamente.'))
      .finally(() => setCarregandoSlots(false))
  }, [dataSelecionada])

  async function confirmar() {
    if (!dataSelecionada || !slotSelecionado || agendando) return
    setAgendando(true)
    setErro('')

    const res = await fetch('/api/agendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: lead.nome,
        email: lead.email,
        whatsapp: lead.whatsapp,
        slot: { date: dataSelecionada, time: slotSelecionado },
      }),
    })

    if (res.status === 409) {
      setErro('Este horário acabou de ser ocupado. Escolha outro.')
      setSlotSelecionado('')
      setAgendando(false)
      // Reload slots
      setCarregandoSlots(true)
      fetch(`/api/slots?date=${dataSelecionada}`)
        .then((r) => r.json())
        .then((data) => setSlots(data.slots ?? []))
        .finally(() => setCarregandoSlots(false))
      return
    }

    if (!res.ok) {
      setErro('Não foi possível confirmar o agendamento. Tente novamente.')
      setAgendando(false)
      return
    }

    const data = await res.json()
    setMeetLink(data.meetLink)
    setStartTime(data.startTime)
    setConfirmado(true)
    setAgendando(false)
  }

  if (confirmado) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/60 p-5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Reunião confirmada!</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Você receberá um convite no email <strong>{lead.email}</strong> com
              o link do Google Meet.
            </p>
            {meetLink && (
              <a
                href={meetLink}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-2"
              >
                <Video className="size-3.5" />
                Acessar Google Meet
              </a>
            )}
          </div>
        </div>
        <Button size="lg" onClick={() => onConfirmar(meetLink, startTime)}>
          Continuar
          <ArrowRight className="size-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-medium text-foreground">Escolha um dia</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {dias.map((dia) => {
            const str = toDateString(dia)
            return (
              <button
                key={str}
                type="button"
                onClick={() => setDataSelecionada(str)}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors',
                  dataSelecionada === str
                    ? 'border-primary bg-accent text-accent-foreground'
                    : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary',
                )}
              >
                {DIAS_PT[dia.getDay()]}, {dia.getDate()} {MESES_PT[dia.getMonth()]}
              </button>
            )
          })}
        </div>
      </div>

      {dataSelecionada && (
        <div>
          <p className="text-sm font-medium text-foreground">Escolha um horário</p>
          {carregandoSlots ? (
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Verificando disponibilidade...
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.disponivel}
                  onClick={() => slot.disponivel && setSlotSelecionado(slot.time)}
                  className={cn(
                    'rounded-lg border px-2 py-2 text-center text-sm font-medium transition-colors',
                    !slot.disponivel &&
                      'cursor-not-allowed border-border bg-muted text-muted-foreground opacity-40',
                    slot.disponivel &&
                      slotSelecionado === slot.time &&
                      'border-primary bg-accent text-accent-foreground',
                    slot.disponivel &&
                      slotSelecionado !== slot.time &&
                      'border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary',
                  )}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {erro && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}

      <Button
        size="lg"
        disabled={!dataSelecionada || !slotSelecionado || agendando}
        onClick={confirmar}
      >
        {agendando ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Confirmando...
          </>
        ) : (
          <>
            Confirmar agendamento
            <Check className="size-4" />
          </>
        )}
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
git add components/slot-picker.tsx
git commit -m "feat: add SlotPicker component for Google Meet scheduling"
```

---

## Task 4 — Update `components/quiz-modal.tsx`

Wire `SlotPicker` into the modal, add the `'agendar'` flow step, replace "Ligação" with "Google Meet", remove the old `agendamentoUrl` references, and pass `meetLink` through to the final survey submission.

**Files:**
- Modify: `components/quiz-modal.tsx`

**Interfaces:**
- Consumes: `SlotPicker`, `SlotPickerProps` from `@/components/slot-picker` (Task 3)
- Consumes: `Video` icon from `lucide-react`
- Produces: `meetLink` and `meetStartTime` state passed as props to `PesquisaView`

- [ ] **Step 1: Add `Video` to lucide imports and import `SlotPicker`**

At the top of `components/quiz-modal.tsx`, the current lucide import is:
```typescript
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Loader2,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react'
```

Replace with:
```typescript
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react'
```

(Remove `Calendar` — no longer used. Add `Video`.)

After the existing component imports (after the `cn` import line), add:
```typescript
import { SlotPicker } from '@/components/slot-picker'
```

- [ ] **Step 2: Update `Etapa` type and remove `agendamentoUrl`**

Replace line 40:
```typescript
type Etapa = 'questionario' | 'processando' | 'diagnostico' | 'lead' | 'participacao' | 'final'
```
With:
```typescript
type Etapa = 'questionario' | 'processando' | 'diagnostico' | 'lead' | 'participacao' | 'agendar' | 'final'
```

Remove line 49:
```typescript
const agendamentoUrl = process.env.NEXT_PUBLIC_AGENDAMENTO_URL
```

- [ ] **Step 3: Add `meetLink` and `meetStartTime` state; update `resetar()`**

After `const [contactPreference, setContactPreference] = useState('')` (line 67), add:
```typescript
  const [meetLink, setMeetLink] = useState('')
  const [meetStartTime, setMeetStartTime] = useState('')
```

In `resetar()`, after `setContactPreference('')`, add:
```typescript
    setMeetLink('')
    setMeetStartTime('')
```

- [ ] **Step 4: Replace the participacao confirmed sub-state**

The current `participacaoConfirmada` block (lines 484–523) has two `OpcaoBotao` entries (WhatsApp and Ligação) and a `Continuar` button that always goes to `'final'`.

Replace the confirmed sub-state `<>…</>` block (from `<div className="mb-5 …` through the closing `</>`) with:

```tsx
              <>
                <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-7" />
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  Obrigado pelo interesse!
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Estamos conversando com psicólogos para entender melhor os desafios
                  do início da carreira e validar possíveis soluções. Nossa equipe
                  analisará suas respostas e entrará em contato em até 48 horas úteis.
                </p>
                <div className="mt-8 w-full max-w-xs text-left">
                  <p className="text-sm font-medium text-foreground">
                    Como você prefere que entremos em contato?
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <OpcaoBotao
                      selecionado={contactPreference === 'whatsapp'}
                      rotulo="WhatsApp"
                      onClick={() => setContactPreference('whatsapp')}
                    />
                    <OpcaoBotao
                      selecionado={contactPreference === 'meet'}
                      rotulo="Google Meet"
                      onClick={() => setContactPreference('meet')}
                    />
                  </div>
                  <Button
                    size="lg"
                    className="mt-6 w-full"
                    disabled={!contactPreference}
                    onClick={() =>
                      setEtapa(contactPreference === 'meet' ? 'agendar' : 'final')
                    }
                  >
                    Continuar
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </>
```

- [ ] **Step 5: Add the `'agendar'` etapa block**

After the closing `)}` of the `{etapa === 'participacao' && (…)}` block and before `{etapa === 'final' && (…)}`, insert:

```tsx
        {etapa === 'agendar' && (
          <div className="flex max-h-[80vh] flex-col overflow-y-auto px-6 py-8">
            <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <Video className="size-3.5" />
              Google Meet
            </span>
            <h2 className="text-balance text-xl font-semibold text-foreground">
              Escolha o melhor horário
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Reuniões de 15 minutos, segunda a sexta das 12h às 18h.
            </p>
            <div className="mt-6">
              <SlotPicker
                lead={lead}
                onConfirmar={(link, time) => {
                  setMeetLink(link)
                  setMeetStartTime(time)
                  setEtapa('final')
                }}
              />
            </div>
          </div>
        )}
```

- [ ] **Step 6: Pass `meetLink` to `PesquisaView`**

In the `{etapa === 'final' && diagnostico && (…)}` block, update the `PesquisaView` usage:

```tsx
        {etapa === 'final' && diagnostico && (
          <PesquisaView
            diagnostico={diagnostico}
            lead={lead}
            pesquisa={pesquisa}
            respostas={respostas}
            querParticipar={querParticipar}
            contactPreference={contactPreference}
            meetLink={meetLink}
            setPesquisa={setPesquisa}
            onFinalizar={() => fechar(false)}
          />
        )}
```

- [ ] **Step 7: Update `PesquisaView` props and payload**

In the `PesquisaView` function, add `meetLink: string` to its props type and parameter list:

```typescript
function PesquisaView({
  diagnostico,
  lead,
  pesquisa,
  respostas,
  querParticipar,
  contactPreference,
  meetLink,
  setPesquisa,
  onFinalizar,
}: {
  diagnostico: Diagnostico
  lead: { nome: string; email: string; whatsapp: string }
  pesquisa: Pesquisa
  respostas: Respostas
  querParticipar: string
  contactPreference: string
  meetLink: string
  setPesquisa: React.Dispatch<React.SetStateAction<Pesquisa>>
  onFinalizar: () => void
}) {
```

In `enviarPesquisa`, add `meetLink` to the payload:

```typescript
    const payload = {
      respostas,
      diagnostico,
      lead,
      pesquisa,
      querParticipar,
      contactPreference,
      meetLink,
      enviadoEm: new Date().toISOString(),
      origem: capturarOrigemTrafego(),
    }
```

- [ ] **Step 8: Remove `agendamentoUrl` block from success state; add `meetLink` display**

In the `enviado` return block, find and remove this section entirely:

```tsx
        {agendamentoUrl && (
          <div className="mt-8 w-full rounded-2xl border border-border bg-secondary/60 p-5 text-left">
            <h3 className="text-base font-semibold text-foreground">
              Gostaria de compartilhar sua experiência?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Uma conversa rápida de 15 minutos ajuda a construir a melhor solução
              para psicólogos em início de carreira.
            </p>
            <a
              href={agendamentoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              onClick={() => track('Agendamento Clicado')}
            >
              <Calendar className="size-4" />
              Agendar conversa
            </a>
          </div>
        )}
```

Replace with:

```tsx
        {meetLink && (
          <div className="mt-8 w-full rounded-2xl border border-border bg-secondary/60 p-5 text-left">
            <h3 className="text-base font-semibold text-foreground">
              Sua reunião está agendada
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Você receberá um convite no seu email com os detalhes e o link do
              Google Meet.
            </p>
            <a
              href={meetLink}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Video className="size-4" />
              Acessar Google Meet
            </a>
          </div>
        )}
```

- [ ] **Step 9: Verify TypeScript compiles with zero errors**

```bash
npx tsc --noEmit
```

Expected: exit 0.

- [ ] **Step 10: Verify build**

```bash
npm run build
```

Expected: successful build.

- [ ] **Step 11: Commit**

```bash
git add components/quiz-modal.tsx
git commit -m "feat: add 'agendar' flow step with SlotPicker; replace Ligação with Google Meet; remove agendamentoUrl"
```

---

## Task 5 — Data Layer: `lib/sheets.ts`, `/api/diagnostico`, `.env.example`

Add `meetLink` column to Google Sheets, call `criarLembreteWhatsApp` when WhatsApp is chosen, and clean up env files.

**Files:**
- Modify: `lib/sheets.ts`
- Modify: `app/api/diagnostico/route.ts`
- Modify: `.env.example`

**Interfaces:**
- Consumes: `criarLembreteWhatsApp` from `@/lib/calendar` (Task 1)
- Consumes: `meetLink: string` in `LeadPayload` (from Task 4)

- [ ] **Step 1: Update `LeadPayload` in `lib/sheets.ts`**

Add `meetLink: string` to `LeadPayload`:

```typescript
export type LeadPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: Pesquisa
  querParticipar: string
  contactPreference: string
  meetLink: string
  origem: OrigemTrafego
}
```

- [ ] **Step 2: Destructure `meetLink` and add column AB in `appendLead`**

Update the destructure line:
```typescript
  const { lead, respostas, diagnostico, pesquisa, querParticipar, contactPreference, meetLink, origem } = payload
```

Add column AB at the end of the `row` array (after `pesquisa.mainPriority`):
```typescript
    pesquisa.mainPriority,              // Z  mainPriority
    meetLink,                           // AA meetLink
```

Update the range string from `'A:Z'` to `'A:AA'`:
```typescript
    range: 'A:AA',
```

- [ ] **Step 3: Update `app/api/diagnostico/route.ts`**

Replace the entire file:

```typescript
import { NextResponse } from 'next/server'
import { appendLead } from '@/lib/sheets'
import { criarLembreteWhatsApp } from '@/lib/calendar'

export async function POST(request: Request) {
  const payload = await request.json()

  try {
    await appendLead(payload)

    if (payload.contactPreference === 'whatsapp' && payload.lead) {
      await criarLembreteWhatsApp({
        nome: payload.lead.nome,
        email: payload.lead.email,
        whatsapp: payload.lead.whatsapp,
      })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[api/diagnostico] erro:', error)
    return NextResponse.json(
      { ok: false, error: 'Não foi possível salvar o diagnóstico.' },
      { status: 502 },
    )
  }
}
```

- [ ] **Step 4: Update `.env.example`**

Replace the current content of `.env.example` with:

```bash
# URL pública do site (usado em OG tags, sitemap e robots.txt)
NEXT_PUBLIC_SITE_URL=https://visaopsi.com.br

# Google Sheets — integração de captura de leads
# ID da planilha: retirar da URL https://docs.google.com/spreadsheets/d/<ID>/edit
GOOGLE_SHEETS_ID=

# E-mail do Service Account criado no Google Cloud Console
GOOGLE_SERVICE_ACCOUNT_EMAIL=

# Chave privada do Service Account (formato PEM, cole com as quebras de linha)
# No arquivo .env.local, use \n literal entre as linhas da chave
GOOGLE_PRIVATE_KEY=

# Google Calendar — agendamento de entrevistas por Google Meet
# ID do calendário da VisaPsi (compartilhar com GOOGLE_SERVICE_ACCOUNT_EMAIL,
# permissão "Fazer alterações nos eventos")
GOOGLE_CALENDAR_ID=
```

- [ ] **Step 5: Verify TypeScript compiles with zero errors**

```bash
npx tsc --noEmit
```

Expected: exit 0.

- [ ] **Step 6: Verify build**

```bash
npm run build
```

Expected: successful build.

- [ ] **Step 7: Commit**

```bash
git add lib/sheets.ts app/api/diagnostico/route.ts .env.example
git commit -m "feat: add meetLink to Sheets payload; call criarLembreteWhatsApp for WhatsApp contacts; update env.example"
```

---

## Self-Review

### Spec Coverage

| Spec Requirement | Task | Status |
|---|---|---|
| `lib/calendar.ts` with `getAvailableSlots`, `criarEventoMeet`, `criarLembreteWhatsApp` | Task 1 | ✓ |
| `GOOGLE_CALENDAR_ID` env var | Task 1 step 3 | ✓ |
| `GET /api/slots` — validate date (weekend, past, format) | Task 2 | ✓ |
| `POST /api/agendar` — double-check + 409 on conflict | Task 2 | ✓ |
| `SlotPicker` — 14 business days, 12h–18h, 15-min slots | Task 3 | ✓ |
| Disabled slots shown greyed | Task 3 | ✓ |
| 409 → reload slots + show error | Task 3 | ✓ |
| Confirmed state with Meet link before "Continuar" | Task 3 | ✓ |
| `Etapa` gains `'agendar'` | Task 4 step 2 | ✓ |
| Remove `agendamentoUrl` / `Calendar` icon / `NEXT_PUBLIC_AGENDAMENTO_URL` | Task 4 steps 1, 2, 8 | ✓ |
| Remove "Ligação" — replace with "Google Meet" | Task 4 step 4 | ✓ |
| Meet → `setEtapa('agendar')`, WhatsApp → `setEtapa('final')` | Task 4 step 4 | ✓ |
| `'agendar'` etapa renders `SlotPicker` | Task 4 step 5 | ✓ |
| `meetLink` in survey payload | Task 4 steps 6–7 | ✓ |
| Success screen shows Meet link | Task 4 step 8 | ✓ |
| Column AA (`meetLink`) in Sheets | Task 5 step 2 | ✓ |
| `criarLembreteWhatsApp` called on WhatsApp path | Task 5 step 3 | ✓ |
| `.env.example` updated | Task 5 step 4 | ✓ |
| `resetar()` resets `meetLink` and `meetStartTime` | Task 4 step 3 | ✓ |

### Type Consistency

- `criarEventoMeet` returns `{ meetLink: string; startTime: string }` — consumed identically in Task 3 and Task 4.
- `SlotPickerProps.onConfirmar(meetLink, startTime)` — called in Task 3, bound in Task 4.
- `LeadPayload.meetLink` — defined in Task 5, sent from `PesquisaView` in Task 4.
- `criarLembreteWhatsApp` signature `{ nome, email, whatsapp }` — defined in Task 1, called in Task 5.
- Google Sheets range `A:AA` (27 columns, A=1…AA=27) — row array has 27 entries after Task 5.
