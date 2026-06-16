'use client'

import { Brain, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SiteHeader({ onAbrirQuiz }: { onAbrirQuiz: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Brain className="size-5" />
          </span>
          <span className="text-base font-semibold tracking-tight text-foreground">
            ConsultorioPleno
          </span>
        </div>
        <Button onClick={onAbrirQuiz} className="hidden sm:inline-flex">
          Calcular grátis
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </header>
  )
}

export function CtaFinal({ onAbrirQuiz }: { onAbrirQuiz: () => void }) {
  return (
    <section className="px-6 pb-20">
      <div className="mx-auto max-w-4xl rounded-3xl bg-primary px-8 py-14 text-center text-primary-foreground lg:py-16">
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          Descubra hoje o que separa você do consultório dos seus sonhos
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-primary-foreground/85">
          É gratuito, leva menos de 2 minutos e o resultado aparece na hora.
        </p>
        <Button
          size="lg"
          variant="secondary"
          className="mt-8 h-12 px-6 text-base"
          onClick={onAbrirQuiz}
        >
          Quero calcular gratuitamente
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Brain className="size-4" />
          </span>
          <span className="text-sm font-medium text-foreground">
            ConsultorioPleno
          </span>
        </div>
        <div className="flex flex-col items-center gap-2 sm:items-end">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <a href="/politica-de-privacidade" className="hover:text-foreground">
              Política de Privacidade
            </a>
            <a href="/termos-de-uso" className="hover:text-foreground">
              Termos de Uso
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} ConsultorioPleno. Diagnóstico em fase
            de validação.
          </p>
        </div>
      </div>
    </footer>
  )
}
