import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description: 'Termos de uso do site do Visaopsi.',
  alternates: { canonical: '/termos-de-uso' },
}

export default function TermosDeUsoPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-sm font-medium text-primary">
          Voltar para o site
        </a>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          Termos de Uso
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          O diagnóstico oferecido pela Visão Psi tem caráter informativo
          e de validação de produto. Os resultados são estimativas baseadas nas
          respostas fornecidas e não substituem orientação financeira,
          contábil, jurídica ou profissional individualizada.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Ao utilizar o diagnóstico, você declara que as informações enviadas
          são verdadeiras dentro do seu melhor conhecimento e concorda que elas
          sejam usadas para análise, melhoria da comunicação e desenvolvimento
          da plataforma.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          A Visão Psi pode alterar este conteúdo conforme o produto
          evoluir e novas funcionalidades forem testadas.
        </p>
      </div>
    </main>
  )
}
