import { EmBreve } from '@/components/landing/em-breve'
import { Footer } from '@/components/landing/footer'
import { FormularioParceria } from '@/components/landing/formulario-parceria'
import { Funcionalidades } from '@/components/landing/funcionalidades'
import { Header } from '@/components/landing/header'
import { Hero } from '@/components/landing/hero'
import { Mensagem } from '@/components/landing/mensagem'
import { Perguntas } from '@/components/landing/perguntas'
import { Programa } from '@/components/landing/programa'
import { Seguranca } from '@/components/landing/seguranca'
import { dadosEstruturados } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // Conteúdo gerado por nós a partir de lib/faq.ts, sem entrada de usuário.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dadosEstruturados(SITE_URL)).replace(/</g, '\\u003c'),
        }}
      />
      <Header />
      <main>
        <Hero />
        <Mensagem />
        <Funcionalidades />
        <EmBreve />
        <Seguranca />
        <Programa />
        <Perguntas />
        <FormularioParceria />
      </main>
      <Footer />
    </>
  )
}
