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

    const controller = new AbortController()

    fetch(`/api/slots?date=${dataSelecionada}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setErro('Não foi possível carregar os horários. Tente novamente.')
      })
      .finally(() => setCarregandoSlots(false))

    return () => controller.abort()
  }, [dataSelecionada])

  async function confirmar() {
    if (!dataSelecionada || !slotSelecionado || agendando) return
    setAgendando(true)
    setErro('')
    try {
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
        // Reload slots
        setCarregandoSlots(true)
        fetch(`/api/slots?date=${dataSelecionada}`)
          .then((r) => r.json())
          .then((data) => setSlots(data.slots ?? []))
          .catch(() => setCarregandoSlots(false))
          .finally(() => setCarregandoSlots(false))
        return
      }

      if (!res.ok) {
        setErro('Não foi possível confirmar o agendamento. Tente novamente.')
        return
      }

      const data = await res.json()
      setMeetLink(data.meetLink)
      setStartTime(data.startTime)
      setConfirmado(true)
    } catch {
      setErro('Erro de conexão. Verifique sua internet e tente novamente.')
    } finally {
      setAgendando(false)
    }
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
          ) : slots.length > 0 && slots.every((s) => !s.disponivel) ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nenhum horário disponível neste dia. Escolha outra data.
            </p>
          ) : slots.length > 0 ? (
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
          ) : null}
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
