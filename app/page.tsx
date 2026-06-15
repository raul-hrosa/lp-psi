'use client'

import { useEffect, useState } from 'react'
import { track } from '@vercel/analytics'
import { Hero } from '@/components/hero'
import { ComoFunciona, Dores } from '@/components/secoes'
import { CtaFinal, SiteFooter, SiteHeader } from '@/components/site-chrome'
import { QuizModal } from '@/components/quiz-modal'
import { capturarOrigemTrafego } from '@/lib/trafego'

export default function Page() {
  const [quizAberto, setQuizAberto] = useState(false)

  useEffect(() => {
    capturarOrigemTrafego()
    track('Landing Page Visitada')
  }, [])

  const abrirQuiz = (origem: string) => {
    track('CTA Clicado', { origem })
    track('Diagnostico Iniciado', { origem })
    setQuizAberto(true)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader onAbrirQuiz={() => abrirQuiz('header')} />
      <Hero onAbrirQuiz={() => abrirQuiz('hero')} />
      <ComoFunciona />
      <Dores />
      <CtaFinal onAbrirQuiz={() => abrirQuiz('cta_final')} />
      <SiteFooter />
      <QuizModal open={quizAberto} onOpenChange={setQuizAberto} />
    </main>
  )
}
