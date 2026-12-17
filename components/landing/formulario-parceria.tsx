'use client'

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { maskTelefone } from '@/lib/masks'
import {
  mascararCrp,
  validarCandidatura,
  type Candidatura,
  type Erros,
} from '@/lib/parceria'

const VAZIO: Candidatura = {
  nome: '',
  email: '',
  whatsapp: '',
  crp: '',
  tempoAtuacao: '2-a-5',
  formato: 'online',
  dificuldade: '',
  website: '',
}

const ORDEM: (keyof Candidatura)[] = [
  'nome',
  'email',
  'whatsapp',
  'crp',
  'tempoAtuacao',
  'formato',
  'dificuldade',
]

const campoClasse =
  'mt-1.5 w-full rounded-lg border border-[#CFE3D8] bg-white px-3.5 py-3 text-base text-[#18352B] outline-none transition-colors placeholder:text-[#8aa196] focus-visible:border-brand-600 focus-visible:ring-3 focus-visible:ring-brand-400/40 aria-invalid:border-red-600'

export function FormularioParceria() {
  const [valores, setValores] = useState<Candidatura>(VAZIO)
  const [erros, setErros] = useState<Erros>({})
  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [enviado, setEnviado] = useState(false)
  const travado = useRef(false)

  function mudar(campo: keyof Candidatura, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }))
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }))
  }

  const aoDigitar =
    (campo: keyof Candidatura, tratar?: (v: string) => string) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      mudar(campo, tratar ? tratar(e.target.value) : e.target.value)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (travado.current) return
    const novos = validarCandidatura(valores)
    setErros(novos)
    const primeiro = ORDEM.find((c) => novos[c])
    if (primeiro) {
      document.getElementById(`parceria-${primeiro}`)?.focus()
      return
    }
    travado.current = true
    setEnviando(true)
    setAviso('')
    try {
      const resposta = await fetch('/api/parceria', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(valores),
      })
      if (resposta.ok) {
        setEnviado(true)
        return
      }
      const corpo = (await resposta.json().catch(() => ({}))) as {
        message?: string
      }
      setAviso(
        corpo.message ?? 'Não foi possível enviar agora. Tente novamente em instantes.',
      )
    } catch {
      setAviso('Não foi possível enviar agora. Tente novamente em instantes.')
    } finally {
      travado.current = false
      setEnviando(false)
    }
  }

  const erro = (c: keyof Candidatura) =>
    erros[c] ? (
      <p id={`parceria-${c}-erro`} className="mt-1.5 text-sm text-red-700">
        {erros[c]}
      </p>
    ) : null

  const ligar = (c: keyof Candidatura) => ({
    id: `parceria-${c}`,
    name: c,
    'aria-invalid': erros[c] ? true : undefined,
    'aria-describedby': erros[c] ? `parceria-${c}-erro` : undefined,
  })

  return (
    <section
      id="candidatura"
      className="mx-auto max-w-[1200px] scroll-mt-20 px-5 pb-20 md:px-8"
    >
      <div className="mx-auto max-w-[720px] rounded-[28px] border border-[#CFE3D8] bg-white p-7 shadow-[0_2px_10px_rgba(20,92,67,0.06)] md:p-10">
        <h2 className="text-[30px] leading-tight font-bold tracking-tight text-[#18352B]">
          Seja parceiro
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#4a5f56]">
          Preencha os dados abaixo. Os selecionados usam o Visaopsi gratuitamente
          por 30 dias, prorrogáveis, e nos ajudam com feedback para aprimorar o
          sistema.
        </p>

        {enviado ? (
          <p
            role="status"
            className="mt-8 rounded-xl bg-brand-100 px-5 py-4 text-lg font-medium text-brand-700"
          >
            Candidatura recebida. Retornaremos por e-mail ou WhatsApp.
          </p>
        ) : (
          <form onSubmit={enviar} noValidate className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="parceria-nome" className="text-sm font-semibold text-[#18352B]">
                Nome completo
              </label>
              <input {...ligar('nome')} type="text" autoComplete="name" value={valores.nome} onChange={aoDigitar('nome')} className={campoClasse} />
              {erro('nome')}
            </div>
            <div>
              <label htmlFor="parceria-email" className="text-sm font-semibold text-[#18352B]">
                E-mail
              </label>
              <input {...ligar('email')} type="email" autoComplete="email" value={valores.email} onChange={aoDigitar('email')} className={campoClasse} />
              {erro('email')}
            </div>
            <div>
              <label htmlFor="parceria-whatsapp" className="text-sm font-semibold text-[#18352B]">
                WhatsApp
              </label>
              <input {...ligar('whatsapp')} type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" value={valores.whatsapp} onChange={aoDigitar('whatsapp', maskTelefone)} className={campoClasse} />
              {erro('whatsapp')}
            </div>
            <div>
              <label htmlFor="parceria-crp" className="text-sm font-semibold text-[#18352B]">
                CRP
              </label>
              <input {...ligar('crp')} type="text" inputMode="numeric" placeholder="06/123456" value={valores.crp} onChange={aoDigitar('crp', mascararCrp)} className={campoClasse} />
              {erro('crp')}
            </div>
            <div>
              <label htmlFor="parceria-tempoAtuacao" className="text-sm font-semibold text-[#18352B]">
                Tempo de atuação
              </label>
              <select {...ligar('tempoAtuacao')} value={valores.tempoAtuacao} onChange={aoDigitar('tempoAtuacao')} className={campoClasse}>
                <option value="ate-2">Até 2 anos</option>
                <option value="2-a-5">De 2 a 5 anos</option>
                <option value="mais-de-5">Mais de 5 anos</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="parceria-formato" className="text-sm font-semibold text-[#18352B]">
                Como você atende
              </label>
              <select {...ligar('formato')} value={valores.formato} onChange={aoDigitar('formato')} className={campoClasse}>
                <option value="online">Online</option>
                <option value="presencial">Presencial</option>
                <option value="online-e-presencial">Online e presencial</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="parceria-dificuldade" className="text-sm font-semibold text-[#18352B]">
                Principal dificuldade na gestão do consultório{' '}
                <span className="font-normal text-[#6b8077]">(opcional)</span>
              </label>
              <textarea {...ligar('dificuldade')} rows={4} value={valores.dificuldade} onChange={aoDigitar('dificuldade')} className={campoClasse} />
              {erro('dificuldade')}
            </div>

            {/* Campo-isca: invisível para pessoas, preenchido por robôs. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="parceria-website">Site</label>
              <input id="parceria-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={valores.website} onChange={aoDigitar('website')} />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={enviando}
                className="inline-flex min-h-14 w-full items-center justify-center rounded-lg bg-brand-700 px-8 text-lg font-semibold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
              >
                {enviando ? 'Enviando…' : 'Quero ser parceiro'}
              </button>
              <div role="alert" aria-live="assertive">
                {aviso && (
                  <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-[15px] text-red-800">
                    {aviso}
                  </p>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
