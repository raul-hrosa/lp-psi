import { CircleCheck } from 'lucide-react'

const ITENS = [
  'Acesso gratuito por 30 dias, prorrogável',
  'Acompanhamento próximo',
  'Seu feedback direciona a evolução',
  'Vagas limitadas',
]

export function Programa() {
  return (
    <section id="programa" className="scroll-mt-20 px-5 pb-16 md:px-8">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-10 rounded-[28px] bg-brand-700 p-8 text-white md:p-12">
        <div className="min-w-0 flex-1 basis-[380px]">
          <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold">
            Programa de parceiros
          </span>
          <h2 className="mt-4 text-[32px] leading-tight font-bold tracking-tight md:text-[40px]">
            Faça parte da evolução do Visaopsi.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/85">
            Use a plataforma gratuitamente por 30 dias, com possibilidade de
            prorrogação, compartilhe sua experiência e ajude a construir as
            próximas funcionalidades. Nosso objetivo é colher feedback e
            melhorias para aprimorar o sistema.
          </p>
        </div>
        <div className="min-w-0 flex-1 basis-[300px]">
          <ul className="space-y-3">
            {ITENS.map((t) => (
              <li key={t} className="flex items-center gap-3 text-lg">
                <CircleCheck
                  className="size-6 flex-none text-brand-400"
                  aria-hidden="true"
                />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <a
            href="#candidatura"
            className="mt-8 inline-flex min-h-14 items-center rounded-lg bg-white px-8 text-lg font-semibold text-brand-700 transition-colors hover:bg-brand-100"
          >
            Quero ser parceiro&nbsp;&rarr;
          </a>
        </div>
      </div>
    </section>
  )
}
