import { EmBreve } from '@/components/landing/em-breve'
import { Footer } from '@/components/landing/footer'
import { FormularioParceria } from '@/components/landing/formulario-parceria'
import { Funcionalidades } from '@/components/landing/funcionalidades'
import { Header } from '@/components/landing/header'
import { Hero } from '@/components/landing/hero'
import { Mensagem } from '@/components/landing/mensagem'
import { Programa } from '@/components/landing/programa'
import { Seguranca } from '@/components/landing/seguranca'

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Mensagem />
        <Funcionalidades />
        <EmBreve />
        <Seguranca />
        <Programa />
        <FormularioParceria />
      </main>
      <Footer />
    </>
  )
}
