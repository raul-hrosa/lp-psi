import Image from 'next/image'

const CARTOES = [
  {
    titulo: 'Agenda inteligente',
    texto:
      'Atendimentos recorrentes, sessões online e presenciais em uma agenda organizada.',
    imagem: '/landing/card-agenda.png',
    alt: 'Agenda semanal com sessões online e presenciais',
  },
  {
    titulo: 'Gestão de pacientes',
    texto:
      'Cadastro simples, próxima sessão e situação de pagamento de cada paciente, com agendamento solicitado pelo próprio paciente.',
    imagem: '/landing/card-pacientes.png',
    alt: 'Lista de pacientes com recorrência e situação de pagamento',
  },
  {
    titulo: 'Controle financeiro',
    texto:
      'Registre cada sessão, acompanhe recebimentos e pendências com clareza.',
    imagem: '/landing/card-financeiro.png',
    alt: 'Resumo financeiro do mês com valores recebidos e a receber',
  },
]

export function Funcionalidades() {
  return (
    <section
      id="funcionalidades"
      className="mx-auto max-w-[1200px] scroll-mt-20 px-5 pt-16 pb-6 text-center md:px-8"
    >
      <p className="text-sm font-semibold tracking-[0.14em] text-brand-700 uppercase">
        Funcionalidades disponíveis
      </p>
      <h2 className="mt-3 text-[32px] leading-tight font-bold tracking-tight text-[#18352B] md:text-[40px]">
        Tudo o que você precisa para o seu consultório.
      </h2>
      <div className="mt-12 flex flex-wrap gap-6 text-left">
        {CARTOES.map((c) => (
          <article
            key={c.titulo}
            className="flex min-w-0 flex-1 basis-[300px] flex-col gap-3 rounded-[20px] border border-[#E2ECE6] bg-white p-7 shadow-[0_2px_10px_rgba(20,92,67,0.06)]"
          >
            <h3 className="text-2xl font-semibold text-[#18352B]">{c.titulo}</h3>
            <p className="text-base leading-relaxed text-[#4a5f56]">{c.texto}</p>
            <Image
              src={c.imagem}
              alt={c.alt}
              width={2300}
              height={1280}
              sizes="(min-width: 1024px) 360px, 100vw"
              className="mt-2 h-auto w-full rounded-xl border border-[#E2ECE6]"
            />
          </article>
        ))}
      </div>
    </section>
  )
}
