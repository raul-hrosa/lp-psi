import { google } from 'googleapis'

if (!process.env.GOOGLE_CALENDAR_ID) {
  throw new Error('GOOGLE_CALENDAR_ID environment variable is required')
}
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID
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

// Brazil abolished DST in 2019, so -03:00 is permanently correct for America/Sao_Paulo
function addMinutes(localDateTime: string, minutes: number): string {
  // localDateTime is "YYYY-MM-DDTHH:MM:SS" (no tz suffix)
  // Parse as UTC-3, add minutes via epoch arithmetic, convert back to local.
  // setMinutes/getMinutes would operate in UTC, producing the wrong local time.
  const d = new Date(localDateTime + '-03:00')
  const local = new Date(d.getTime() + minutes * 60_000 - 3 * 3_600_000)
  return local.toISOString().slice(0, 19)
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

  if (!meetLink) {
    throw new Error('Google Calendar did not return a Meet entry point')
  }

  return { meetLink, startTime: `${startLocal}-03:00` }
}

export async function criarLembreteWhatsApp(params: {
  nome: string
  whatsapp: string
}): Promise<void> {
  const calendar = makeClient()
  const { nome, whatsapp } = params

  const today = new Date()
    .toLocaleDateString('en-CA', { timeZone: TIMEZONE }) // "YYYY-MM-DD"
  const tomorrow = new Date(Date.now() + 86_400_000)
    .toLocaleDateString('en-CA', { timeZone: TIMEZONE }) // "YYYY-MM-DD"

  await calendar.events.insert({
    calendarId: CALENDAR_ID,
    requestBody: {
      summary: `WhatsApp — ${nome}`,
      description: `WhatsApp: ${whatsapp}`,
      start: { date: today },
      end: { date: tomorrow },
    },
  })
}
