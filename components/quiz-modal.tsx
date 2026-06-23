'use client'

import { useEffect, useState } from 'react'
import { track } from '@vercel/analytics'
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
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  gerarBeneficiosRelatorio,
  gerarRecomendacoes,
  gerarResumoDiagnostico,
} from '@/lib/diagnostico-apresentacao'
import {
  calcularDiagnostico,
  formatarReal,
  opcoesFuncionalidade,
  opcoesMainPriority,
  opcoesPreco,
  perguntas,
  type Diagnostico,
  type Respostas,
} from '@/lib/diagnostico'
import { maskMoeda, maskTelefone } from '@/lib/masks'
import { capturarOrigemTrafego } from '@/lib/trafego'
import { cn } from '@/lib/utils'
import { SlotPicker } from '@/components/slot-picker'

type Etapa = 'questionario' | 'processando' | 'diagnostico' | 'lead' | 'participacao' | 'agendar' | 'final'
type Pesquisa = { funcionalidade: string[]; preco: string; mainPriority: string; mainChallenge: string }

const passosProcessamento = [
  'Analisando seu consultório...',
  'Comparando com profissionais do mesmo perfil...',
  'Gerando diagnóstico personalizado...',
]

export function QuizModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [etapa, setEtapa] = useState<Etapa>('questionario')
  const [indice, setIndice] = useState(0)
  const [respostas, setRespostas] = useState<Respostas>({})
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null)
  const [passoProc, setPassoProc] = useState(0)
  const [lead, setLead] = useState({ nome: '', email: '', whatsapp: '' })
  const [consentimento, setConsentimento] = useState(false)
  const [querParticipar, setQueryParticipar] = useState('')
  const [participacaoConfirmada, setParticipacaoConfirmada] = useState(false)
  const [contactPreference, setContactPreference] = useState('')
  const [meetLink, setMeetLink] = useState('')
  const [meetStartTime, setMeetStartTime] = useState('')
  const [pesquisa, setPesquisa] = useState<Pesquisa>({
    funcionalidade: [],
    preco: '',
    mainPriority: '',
    mainChallenge: '',
  })

  const perguntaAtual = perguntas[indice]
  const respostaAtual = respostas[perguntaAtual?.id] ?? ''
  const selecionados = respostaAtual.split(',').filter(Boolean)
  const progresso = ((indice + 1) / perguntas.length) * 100

  useEffect(() => {
    if (!open || etapa !== 'questionario' || !perguntaAtual) return
    track('Pergunta Visualizada', {
      pergunta: perguntaAtual.id,
      indice: indice + 1,
    })
  }, [etapa, indice, open, perguntaAtual])

  function resetar() {
    setEtapa('questionario')
    setIndice(0)
    setRespostas({})
    setDiagnostico(null)
    setPassoProc(0)
    setLead({ nome: '', email: '', whatsapp: '' })
    setConsentimento(false)
    setQueryParticipar('')
    setParticipacaoConfirmada(false)
    setContactPreference('')
    setMeetLink('')
    setMeetStartTime('')
    setPesquisa({ funcionalidade: [], preco: '', mainPriority: '', mainChallenge: '' })
  }

  function fechar(aberto: boolean) {
    if (!aberto && open && etapa === 'questionario' && perguntaAtual) {
      track('Diagnostico Abandonado', {
        pergunta: perguntaAtual.id,
        indice: indice + 1,
      })
    }
    onOpenChange(aberto)
    if (!aberto) setTimeout(resetar, 300)
  }

  function definirResposta(valor: string) {
    setRespostas((r) => ({ ...r, [perguntaAtual.id]: valor }))
  }

  function alternarOpcao(valor: string) {
    if (!perguntaAtual.multipla) {
      definirResposta(valor)
      return
    }

    const atuais = (respostas[perguntaAtual.id] ?? '')
      .split(',')
      .filter(Boolean)
    const novos = atuais.includes(valor)
      ? atuais.filter((v) => v !== valor)
      : [...atuais, valor]
    setRespostas((r) => ({ ...r, [perguntaAtual.id]: novos.join(',') }))
  }

  function avancar() {
    track('Pergunta Respondida', {
      pergunta: perguntaAtual.id,
      indice: indice + 1,
    })

    if (indice < perguntas.length - 1) {
      setIndice((i) => i + 1)
    } else {
      iniciarProcessamento()
    }
  }

  function voltar() {
    if (indice > 0) setIndice((i) => i - 1)
  }

  function iniciarProcessamento() {
    setEtapa('processando')
    setPassoProc(0)
    const intervalo = setInterval(() => {
      setPassoProc((p) => {
        if (p >= passosProcessamento.length - 1) {
          clearInterval(intervalo)
          return p
        }
        return p + 1
      })
    }, 1300)

    setTimeout(() => {
      const resultado = calcularDiagnostico(respostas)
      setDiagnostico(resultado)
      track('Diagnostico Concluido', {
        nota: resultado.nota,
        gargalo: resultado.gargalo,
      })
      setEtapa('diagnostico')
    }, 4000)
  }

  const leadValido =
    lead.nome.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(lead.email) &&
    lead.whatsapp.replace(/\D/g, '').length >= 10 &&
    consentimento

  return (
    <Dialog open={open} onOpenChange={fechar} disablePointerDismissal>
      <DialogContent
        showCloseButton={etapa !== 'processando'}
        className={cn(
          'gap-0 overflow-hidden p-0',
          etapa === 'diagnostico' ? 'max-w-4xl' : 'max-w-lg',
        )}
      >
        <DialogTitle className="sr-only">
          Diagnóstico gratuito do consultório
        </DialogTitle>

        {etapa === 'questionario' && (
          <div className="flex flex-col">
            <div className="px-6 pt-6">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>
                  Pergunta {indice + 1} de {perguntas.length}
                </span>
                <span>{Math.round(progresso)}%</span>
              </div>
              <Progress value={progresso} className="h-1.5" />
            </div>

            <div className="px-6 py-8">
              <h2 className="text-balance text-xl font-semibold leading-snug text-foreground">
                {perguntaAtual.titulo}
              </h2>
              {perguntaAtual.descricao && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {perguntaAtual.descricao}
                </p>
              )}

              <div className="mt-6">
                {perguntaAtual.tipo === 'numero' ? (
                  <div className="relative">
                    {perguntaAtual.prefixo && (
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                        {perguntaAtual.prefixo}
                      </span>
                    )}
                    <Input
                      type="text"
                      inputMode="numeric"
                      autoFocus
                      value={respostaAtual}
                      placeholder={perguntaAtual.placeholder}
                      onChange={(e) =>
                        definirResposta(
                          perguntaAtual.formato === 'moeda'
                            ? maskMoeda(e.target.value)
                            : e.target.value.replace(/\D/g, ''),
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && respostaAtual) avancar()
                      }}
                      className={cn(
                        'h-14 text-lg',
                        perguntaAtual.prefixo && 'pl-10',
                      )}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {perguntaAtual.opcoes?.map((op) => {
                      const selecionado = selecionados.includes(op.valor)
                      return (
                        <button
                          key={op.valor}
                          type="button"
                          onClick={() => alternarOpcao(op.valor)}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors',
                            selecionado
                              ? 'border-primary bg-accent text-accent-foreground'
                              : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary',
                          )}
                        >
                          {op.rotulo}
                          <span
                            className={cn(
                              'flex size-5 shrink-0 items-center justify-center border',
                              perguntaAtual.multipla
                                ? 'rounded-md'
                                : 'rounded-full',
                              selecionado
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border',
                            )}
                          >
                            {selecionado && <Check className="size-3" />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
              <Button
                variant="ghost"
                onClick={voltar}
                disabled={indice === 0}
                className="text-muted-foreground"
              >
                <ArrowLeft className="size-4" />
                Voltar
              </Button>
              <Button onClick={avancar} disabled={!respostaAtual} size="lg">
                {indice === perguntas.length - 1
                  ? 'Ver diagnóstico'
                  : 'Continuar'}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        )}

        {etapa === 'processando' && (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="relative mb-8 flex size-16 items-center justify-center rounded-full bg-accent">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
            <div className="flex w-full max-w-xs flex-col gap-3">
              {passosProcessamento.map((texto, i) => {
                const concluido = i < passoProc
                const ativo = i === passoProc
                return (
                  <div
                    key={texto}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all',
                      ativo && 'bg-secondary',
                      i > passoProc && 'opacity-40',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded-full',
                        concluido
                          ? 'bg-primary text-primary-foreground'
                          : ativo
                            ? 'bg-primary/15 text-primary'
                            : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {concluido ? (
                        <Check className="size-3" />
                      ) : ativo ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}
                    </span>
                    <span
                      className={cn(
                        'font-medium',
                        ativo || concluido
                          ? 'text-foreground'
                          : 'text-muted-foreground',
                      )}
                    >
                      {texto}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {etapa === 'diagnostico' && diagnostico && (
          <DiagnosticoView
            diagnostico={diagnostico}
            onContinuar={() => setEtapa('lead')}
          />
        )}

        {etapa === 'lead' && (
          <div className="flex flex-col px-6 py-8">
            <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <Sparkles className="size-3.5" />
              Quase lá
            </span>
            <h2 className="text-balance text-xl font-semibold text-foreground">
              Deixe seu contato para participar dos próximos testes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Vamos usar suas respostas para validar a plataforma e entrar em
              contato com novidades sobre o diagnóstico.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  value={lead.nome}
                  onChange={(e) =>
                    setLead((l) => ({ ...l, nome: e.target.value }))
                  }
                  placeholder="Seu nome completo"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={lead.email}
                  onChange={(e) =>
                    setLead((l) => ({ ...l, email: e.target.value }))
                  }
                  placeholder="voce@email.com"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="whatsapp">WhatsApp</Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  inputMode="numeric"
                  value={lead.whatsapp}
                  onChange={(e) =>
                    setLead((l) => ({
                      ...l,
                      whatsapp: maskTelefone(e.target.value),
                    }))
                  }
                  placeholder="(11) 90000-0000"
                />
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                <input
                  type="checkbox"
                  checked={consentimento}
                  onChange={(e) => setConsentimento(e.target.checked)}
                  className="mt-1 size-4 shrink-0"
                />
                <span>
                  Concordo em receber meu diagnóstico e comunicações sobre a
                  plataforma.
                </span>
              </label>
            </div>

            <Button
              size="lg"
              className="mt-6"
              disabled={!leadValido}
              onClick={() => {
                track('Lead Capturado')
                setEtapa('participacao')
              }}
            >
              Continuar
              <ArrowRight className="size-4" />
            </Button>
          </div>
        )}

        {etapa === 'participacao' && (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            {!participacaoConfirmada ? (
              <>
                <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-accent text-primary">
                  <Sparkles className="size-7" />
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  Gostaria de aprofundar esse diagnóstico?
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Estamos conversando com psicólogos para entender melhor os desafios
                  do início da carreira. Uma conversa rápida de 15 minutos pode nos
                  ajudar a construir soluções mais úteis para a profissão.
                </p>
                <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
                  <Button
                    size="lg"
                    onClick={() => {
                      track('Participacao Respondida', { querParticipar: 'Sim' })
                      setQueryParticipar('Sim')
                      setParticipacaoConfirmada(true)
                    }}
                  >
                    Quero conversar
                    <ArrowRight className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      track('Participacao Respondida', { querParticipar: 'Não' })
                      setQueryParticipar('Não')
                      setEtapa('final')
                    }}
                  >
                    Agora não
                  </Button>
                </div>
              </>
            ) : (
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
            )}
          </div>
        )}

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
      </DialogContent>
    </Dialog>
  )
}

function DiagnosticoView({
  diagnostico,
  onContinuar,
}: {
  diagnostico: Diagnostico
  onContinuar: () => void
}) {
  const { nota, gargalo, meta, atual, atendimentosNecessarios } = diagnostico
  const resumo = gerarResumoDiagnostico(diagnostico)
  const recomendacoes = gerarRecomendacoes(gargalo)
  const beneficiosRelatorio = gerarBeneficiosRelatorio()

  return (
    <div className="flex max-h-[80vh] flex-col overflow-y-auto px-6 py-8">
      <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
        <Sparkles className="size-3.5" />
        Diagnóstico personalizado
      </span>
      <h2 className="text-balance text-xl font-semibold text-foreground">
        Seu diagnóstico está pronto
      </h2>

      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-border bg-secondary/60 p-5">
        <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-full bg-card shadow-sm ring-1 ring-border">
          <span className="text-xl font-bold text-primary">
            {nota}/100
          </span>
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            Maturidade do consultório
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Esta nota representa o estágio atual do seu consultório em relação
            à meta desejada.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Cartao
          icone={<Target className="size-4" />}
          rotulo="Principal gargalo"
          valor={gargalo}
        />
        <Cartao
          icone={<Users className="size-4" />}
          rotulo="Atendimentos para a meta"
          valor={
            atendimentosNecessarios === 0
              ? 'Meta de atendimentos atingida'
              : `Faltam ${atendimentosNecessarios} atendimentos`
          }
        />
        <Cartao
          icone={<TrendingUp className="size-4" />}
          rotulo="Situacao atual"
          valor={formatarReal(atual)}
        />
        <Cartao
          icone={<Target className="size-4" />}
          rotulo="Sua meta"
          valor={formatarReal(meta)}
        />
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground">
          Interpretação do diagnóstico
        </p>
        <div className="mt-3 flex flex-col gap-4">
          {resumo.map((paragrafo) => (
            <div key={paragrafo.titulo}>
              <p className="text-xs font-medium text-foreground">
                {paragrafo.titulo}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {paragrafo.partes.map((parte, index) => (
                  <span
                    key={`${paragrafo.titulo}-${index}`}
                    className={
                      parte.destaque
                        ? 'font-semibold text-primary'
                        : undefined
                    }
                  >
                    {parte.texto}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground">
          Próximas ações recomendadas
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {recomendacoes.map((recomendacao) => (
            <div key={recomendacao} className="flex items-start gap-2">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                <Check className="size-3" />
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {recomendacao}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-secondary/60 p-5">
        <p className="text-sm font-semibold text-foreground">
          O que acontece depois do diagnóstico
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {beneficiosRelatorio.map((beneficio) => (
            <div key={beneficio} className="flex items-start gap-2">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-card text-primary ring-1 ring-border">
                <Check className="size-3" />
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {beneficio}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Button size="lg" className="mt-6" onClick={onContinuar}>
        Quero participar
        <ArrowRight className="size-4" />
      </Button>
    </div>
  )
}

function Cartao({
  icone,
  rotulo,
  valor,
}: {
  icone: React.ReactNode
  rotulo: string
  valor: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="text-primary">{icone}</span>
        <span className="text-xs font-medium">{rotulo}</span>
      </div>
      <p className="mt-2 text-base font-semibold text-foreground">{valor}</p>
    </div>
  )
}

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
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState('')
  const completo = pesquisa.funcionalidade.length > 0 && !!pesquisa.preco && !!pesquisa.mainPriority

  function alternarFuncionalidade(valor: string) {
    setPesquisa((p) => {
      const funcionalidade = p.funcionalidade.includes(valor)
        ? p.funcionalidade.filter((item) => item !== valor)
        : [...p.funcionalidade, valor]

      return { ...p, funcionalidade }
    })
  }

  async function enviarPesquisa() {
    if (!completo || enviando) return

    setEnviando(true)
    setErroEnvio('')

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

    const resposta = await fetch('/api/diagnostico', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!resposta.ok) {
      setErroEnvio(
        'Não foi possível salvar suas respostas agora. Tente novamente em instantes.',
      )
      setEnviando(false)
      return
    }

    track('Pesquisa Final Enviada')
    setEnviado(true)
    setEnviando(false)
  }

  if (enviado) {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">
          Tudo pronto! Obrigado.
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Seu diagnóstico foi salvo com sucesso. Estamos conversando com psicólogos
          em início de carreira para construir a melhor solução possível.
        </p>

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

        <Button size="lg" variant="secondary" className="mt-6" onClick={onFinalizar}>
          Concluir
        </Button>
      </div>
    )
  }

  return (
    <div className="flex max-h-[80vh] flex-col overflow-y-auto px-6 py-8">
      <h2 className="text-balance text-xl font-semibold text-foreground">
        Antes de finalizar, queremos te ouvir
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Algumas perguntas para construirmos a solução ideal para você.
      </p>

      <div className="mt-6">
        <p className="text-sm font-medium text-foreground">
          Qual funcionalidade mais ajudaria você hoje?
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {opcoesFuncionalidade.map((op) => (
            <OpcaoBotao
              key={op.valor}
              selecionado={pesquisa.funcionalidade.includes(op.valor)}
              rotulo={op.rotulo}
              onClick={() => alternarFuncionalidade(op.valor)}
            />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-foreground">
          Quanto você pagaria por uma solução que resolvesse esse problema?
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {opcoesPreco.map((op) => (
            <OpcaoBotao
              key={op.valor}
              selecionado={pesquisa.preco === op.valor}
              rotulo={op.rotulo}
              onClick={() => setPesquisa((p) => ({ ...p, preco: op.valor }))}
            />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-foreground">
          Se você pudesse resolver apenas um problema da sua carreira hoje, qual seria?
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {opcoesMainPriority.map((op) => (
            <OpcaoBotao
              key={op.valor}
              selecionado={pesquisa.mainPriority === op.valor}
              rotulo={op.rotulo}
              onClick={() => setPesquisa((p) => ({ ...p, mainPriority: op.valor }))}
            />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <Label htmlFor="maior-desafio">
          Qual é o maior desafio que você enfrenta hoje na sua carreira?{' '}
          <span className="font-normal text-muted-foreground">(opcional)</span>
        </Label>
        <textarea
          id="maior-desafio"
          value={pesquisa.mainChallenge}
          maxLength={500}
          onChange={(e) =>
            setPesquisa((p) => ({ ...p, mainChallenge: e.target.value }))
          }
          placeholder="Ex.: Tenho dificuldade em conseguir pacientes, não sei quanto cobrar ou não consigo manter uma agenda cheia."
          className="mt-3 min-h-28 w-full resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {pesquisa.mainChallenge.length}/500
        </p>
      </div>

      {erroEnvio && (
        <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erroEnvio}
        </p>
      )}

      <Button
        size="lg"
        className="mt-6"
        disabled={!completo || enviando}
        onClick={enviarPesquisa}
      >
        {enviando ? 'Enviando...' : 'Enviar respostas'}
        <ArrowRight className="size-4" />
      </Button>
    </div>
  )
}

function OpcaoBotao({
  selecionado,
  rotulo,
  onClick,
}: {
  selecionado: boolean
  rotulo: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors',
        selecionado
          ? 'border-primary bg-accent text-accent-foreground'
          : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary',
      )}
    >
      {rotulo}
      {selecionado && <Check className="size-4 shrink-0 text-primary" />}
    </button>
  )
}
