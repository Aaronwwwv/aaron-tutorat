import { ArrowRight } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'

export function Hero() {
  return (
    <section className="flex min-h-svh flex-col justify-end">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-5 pb-12 md:flex-row md:items-end md:justify-between md:px-8 md:pb-[109px]">
        <h1 className="text-balance font-serif text-3xl leading-tight text-foreground md:text-5xl">
          <span className="sr-only">Cours de maths et physique-chimie. </span>
          On reprend les bases,
          <br />
          <span className="text-gold">et on avance.</span>
        </h1>
        <GlassButton href="/reserver">
          Prendre un cours <ArrowRight className="h-4 w-4" />
        </GlassButton>
      </div>
    </section>
  )
}
