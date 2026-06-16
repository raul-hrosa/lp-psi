'use client'

import Image from 'next/image'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Hero({ onAbrirQuiz }: { onAbrirQuiz: () => void }) {
  return (
    <section className="relative overflow-hidden px-6 pb-16 pt-12 lg:pb-24 lg:pt-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-secondary-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Diagnóstico gratuito para psicólogos
          </span>

          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Descubra quanto falta para você viver da psicologia
          </h1>

          <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Receba gratuitamente um diagnóstico do seu consultório e descubra os
            principais obstáculos para atingir sua meta financeira.
          </p>

          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Button size="lg" className="h-12 px-6 text-base" onClick={onAbrirQuiz}>
              Quero calcular gratuitamente
              <ArrowRight className="size-4" />
            </Button>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Leva menos de 2 minutos
            </span>
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-border pt-6">
            <div>
              <p className="text-2xl font-bold text-foreground">Gratuito</p>
              <p className="text-xs text-muted-foreground">
                diagnóstico inicial
              </p>
            </div>
            <div className="h-10 w-px bg-border" />
            <div>
              <p className="text-2xl font-bold text-foreground">Resultado</p>
              <p className="text-xs text-muted-foreground">
                imediato
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-primary/5">
            <Image
              src="/images/psicologa-consultorio.png"
              alt="Psicóloga sorrindo em seu consultório moderno e acolhedor"
              width={720}
              height={720}
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-border bg-card p-4 shadow-lg sm:block">
            <p className="text-xs font-medium text-muted-foreground">
              Maturidade do consultório
            </p>
            <div className="mt-1 flex items-end gap-1">
              <span className="text-3xl font-bold text-primary">58</span>
              <span className="mb-1 text-sm text-muted-foreground">/100</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
