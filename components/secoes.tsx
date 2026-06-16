import {
  ClipboardList,
  LineChart,
  Sparkles,
  TrendingDown,
  Wallet,
  Users,
  Smartphone,
  Compass,
} from 'lucide-react'

const passos = [
  {
    icone: ClipboardList,
    titulo: 'Responda 8 perguntas',
    texto:
      'Conte sobre sua meta, pacientes e rotina. Sem cadastro para começar.',
  },
  {
    icone: LineChart,
    titulo: 'Receba seu diagnóstico',
    texto:
      'Entenda o estágio atual do seu consultório e identifique o principal gargalo para atingir sua meta financeira.',
  },
  {
    icone: Sparkles,
    titulo: 'Saiba o que fazer',
    texto:
      'Descubra quantos pacientes você precisa conquistar e quais ações priorizar nos próximos meses.',
  },
]

const dores = [
  { icone: Users, texto: 'Agenda com poucos pacientes ativos' },
  { icone: Wallet, texto: 'Renda instável e difícil de prever' },
  { icone: TrendingDown, texto: 'Sessão cobrada abaixo do que vale' },
  { icone: Smartphone, texto: 'Instagram parado, sem atrair pacientes' },
  { icone: Compass, texto: 'Falta de clareza sobre o próximo passo' },
  { icone: ClipboardList, texto: 'Finanças do consultório desorganizadas' },
]

export function ComoFunciona() {
  return (
    <section className="px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Um raio-x do seu consultório em minutos
          </h2>
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">
            Pensado para psicólogos recém-formados e profissionais com até 3
            anos de carreira que querem viver da clínica.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {passos.map((passo, i) => (
            <div
              key={passo.titulo}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                <passo.icone className="size-5" />
              </div>
              <p className="mt-4 text-xs font-medium text-muted-foreground">
                Passo {i + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">
                {passo.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {passo.texto}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Dores() {
  return (
    <section className="px-6 pb-16 lg:pb-24">
      <div className="mx-auto max-w-6xl rounded-3xl border border-border bg-secondary/50 p-8 lg:p-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Você se identifica com alguma dessas situações?
          </h2>
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">
            Se sim, seu diagnóstico vai mostrar exatamente por onde começar.
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dores.map((dor) => (
            <div
              key={dor.texto}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-4"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                <dor.icone className="size-4" />
              </span>
              <span className="text-sm font-medium leading-snug text-foreground">
                {dor.texto}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
