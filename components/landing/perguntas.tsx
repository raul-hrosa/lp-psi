import { ChevronDown } from 'lucide-react'
import { FAQ } from '@/lib/faq'

export function Perguntas() {
  return (
    <section
      id="perguntas"
      aria-labelledby="perguntas-titulo"
      className="mx-auto max-w-[860px] scroll-mt-20 px-5 pt-4 pb-16 md:px-8"
    >
      <h2
        id="perguntas-titulo"
        className="text-center text-[32px] leading-tight font-bold tracking-tight text-[#18352B] md:text-[40px]"
      >
        Perguntas frequentes
      </h2>
      <div className="mt-10 space-y-3">
        {FAQ.map((q) => (
          <details
            key={q.pergunta}
            className="group rounded-2xl border border-[#CFE3D8] bg-white px-6 py-5 open:shadow-[0_2px_10px_rgba(20,92,67,0.06)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-[#18352B] [&::-webkit-details-marker]:hidden">
              <h3 className="text-lg font-semibold">{q.pergunta}</h3>
              <ChevronDown
                className="size-5 flex-none text-brand-700 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-base leading-relaxed text-[#4a5f56]">
              {q.resposta}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
