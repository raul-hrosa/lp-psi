import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Como o Visaopsi trata os dados pessoais coletados no site.',
  alternates: { canonical: '/politica-de-privacidade' },
}

export default function PoliticaDePrivacidadePage() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-sm font-medium text-primary">
          Voltar para o site
        </a>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          Política de Privacidade
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Coletamos as respostas do diagnóstico, dados de contato, pesquisa
          final e origem do tráfego para validar a plataforma Visão Psi,
          entender necessidades dos participantes e entrar em contato sobre o
          diagnóstico, novidades e próximos testes.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Os dados podem incluir nome, email, WhatsApp, respostas do
          questionário, diagnóstico calculado, data e hora de envio, UTMs e
          referrer. Esses dados não devem ser vendidos a terceiros.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Para solicitar acesso, correção ou exclusão dos seus dados, entre em
          contato pelo canal oficial informado pela Visão Psi.
        </p>
      </div>
    </main>
  )
}
