import Image from 'next/image'

const ITENS = ['Acesso gratuito por 30 dias', 'Suporte próximo', 'Vagas limitadas']

function Check() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#145C43"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-none"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  )
}

export function Hero() {
  return (
    <section className="bg-gradient-to-b from-[#F6FBF8] to-[#EAF6EF]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-5 pt-12 pb-10 md:px-8">
        <div className="w-full min-w-0 lg:w-[480px] lg:flex-none">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E2ECE6] bg-white px-4 py-2 text-[15px] font-medium text-brand-700">
            <span className="size-2 rounded-full bg-brand-700" />
            Programa de acesso antecipado
          </span>
          <h1 className="mt-6 text-[40px] leading-[1.08] font-bold tracking-tight text-[#18352B] md:text-5xl">
            Gestão prática para o consultório do{' '}
            <span className="text-brand-600">psicólogo autônomo</span>
          </h1>
          <p className="mt-6 max-w-[520px] text-[19px] leading-relaxed text-[#4a5f56]">
            Organize sua agenda, gerencie seus pacientes e controle suas
            cobranças em um só lugar, com segurança e simplicidade.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href="#candidatura"
              className="inline-flex min-h-14 items-center rounded-lg bg-brand-700 px-8 text-lg font-semibold text-white transition-colors hover:bg-brand-800"
            >
              Quero ser parceiro&nbsp;&rarr;
            </a>
            <a
              href="#funcionalidades"
              className="text-[17px] font-semibold text-brand-700 hover:underline"
            >
              Ver funcionalidades
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px] text-[#4a5f56]">
            {ITENS.map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Check />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 flex-1 basis-full lg:basis-0">
          <Image
            src="/landing/hero.png"
            alt="Painel do Visaopsi: visão geral com sessões, comparecimento, valores a receber, pedidos e próximas sessões"
            width={3400}
            height={2600}
            priority
            sizes="(min-width: 1024px) 640px, 100vw"
            className="h-auto w-full rounded-2xl border border-[#CFE3D8] shadow-[0_36px_64px_-28px_rgba(20,60,45,0.45),0_10px_24px_-10px_rgba(20,60,45,0.18)]"
          />
        </div>
      </div>
    </section>
  )
}
