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
          O diagnostico oferecido pela ConsultorioPleno tem carater informativo
          e de validacao de produto. Os resultados sao estimativas baseadas nas
          respostas fornecidas e nao substituem orientacao financeira,
          contabil, juridica ou profissional individualizada.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Ao utilizar o diagnostico, voce declara que as informacoes enviadas
          sao verdadeiras dentro do seu melhor conhecimento e concorda que elas
          sejam usadas para analise, melhoria da comunicacao e desenvolvimento
          da plataforma.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          A ConsultorioPleno pode alterar este conteudo conforme o produto
          evoluir e novas funcionalidades forem testadas.
        </p>
      </div>
    </main>
  )
}
