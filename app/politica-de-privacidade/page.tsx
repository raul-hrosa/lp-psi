export default function PoliticaDePrivacidadePage() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-sm font-medium text-primary">
          Voltar para o site
        </a>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          Politica de Privacidade
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Coletamos as respostas do diagnostico, dados de contato, pesquisa
          final e origem do trafego para validar a plataforma ConsultorioPleno,
          entender necessidades dos participantes e entrar em contato sobre o
          diagnostico, novidades e proximos testes.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Os dados podem incluir nome, email, WhatsApp, respostas do
          questionario, diagnostico calculado, data e hora de envio, UTMs e
          referrer. Esses dados nao devem ser vendidos a terceiros.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Para solicitar acesso, correcao ou exclusao dos seus dados, entre em
          contato pelo canal oficial informado pela ConsultorioPleno.
        </p>
      </div>
    </main>
  )
}
