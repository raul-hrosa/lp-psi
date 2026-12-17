import Image from 'next/image'
import { Info } from 'lucide-react'

const ITENS = [
  {
    imagem: '/landing/embreve-asaas.png',
    largura: 535,
    titulo: 'Integração com Asaas',
    texto:
      'O controle de pagamentos passa a ser feito dentro da plataforma, conectado ao Asaas.',
  },
  {
    imagem: '/landing/embreve-anotacoes.png',
    largura: 527,
    titulo: 'Anotações do paciente',
    texto:
      'O paciente registra, a qualquer momento, o que quer levar para a próxima consulta.',
  },
  {
    imagem: '/landing/embreve-whatsapp.png',
    largura: 531,
    titulo: 'Automação com WhatsApp',
    texto:
      'Confirmações e lembretes de sessão enviados ao paciente automaticamente.',
  },
]

export function EmBreve() {
  return (
    <section id="embreve" className="scroll-mt-20 bg-[#E8F5EE]">
      <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-8">
        <h2 className="text-[32px] leading-tight font-bold tracking-tight text-[#18352B] md:text-[40px]">
          Em breve no Visaopsi
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[#4a5f56]">
          Estamos evoluindo a plataforma junto com os primeiros parceiros. A
          ordem de entrega será definida a partir do feedback recebido.
        </p>
        <div className="mt-10 flex flex-wrap gap-6">
          {ITENS.map(({ imagem, largura, titulo, texto }) => (
            <article
              key={titulo}
              className="flex min-w-0 flex-1 basis-[280px] flex-col overflow-hidden rounded-[20px] border border-[#CFE3D8] bg-white"
            >
              <Image
                src={imagem}
                alt=""
                width={largura}
                height={186}
                sizes="(min-width: 1024px) 380px, 100vw"
                className="h-auto w-full"
              />
              <div className="flex flex-1 flex-col p-7">
                <h3 className="sr-only">{titulo}</h3>
                <p className="flex-1 text-base leading-relaxed text-[#4a5f56]">
                  {texto}
                </p>
                <span className="mt-5 self-start rounded-full bg-[#FFE8B3] px-3 py-1 text-sm font-semibold text-[#7a4b00]">
                  Em desenvolvimento
                </span>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#CFE3D8] bg-white px-5 py-4 text-[15px] leading-relaxed text-[#4a5f56]">
          <Info className="mt-0.5 size-5 flex-none text-brand-700" aria-hidden="true" />
          <span>
            <strong className="text-[#18352B]">
              O Visaopsi não é um prontuário eletrônico.
            </strong>{' '}
            Ele organiza agenda, pacientes e cobranças e não substitui o
            registro clínico do atendimento.
          </span>
        </div>
      </div>
    </section>
  )
}
