import { CircleCheck, ShieldCheck } from 'lucide-react'

const ITENS = [
  'Paciente não informa o motivo da consulta',
  'Portabilidade: exporte os dados de cada paciente',
  'Exclusão de dados sob sua solicitação',
  'Isolamento entre pacientes',
  'Criptografia nas funcionalidades em desenvolvimento',
]

export function Seguranca() {
  return (
    <section
      id="seguranca"
      className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-16 md:px-8"
    >
      <div className="flex flex-wrap items-center gap-12">
        <div className="min-w-0 flex-1 basis-[380px]">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
            <ShieldCheck className="size-8" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-[32px] leading-tight font-bold tracking-tight text-[#18352B] md:text-[40px]">
            Segurança e privacidade em primeiro lugar.
          </h2>
        </div>
        <ul className="min-w-0 flex-1 basis-[380px] space-y-4">
          {ITENS.map((t) => (
            <li
              key={t}
              className="flex items-center gap-3 text-lg text-[#4a5f56]"
            >
              <CircleCheck
                className="size-6 flex-none text-brand-700"
                aria-hidden="true"
              />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
