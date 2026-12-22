import { ArrowRight } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'
import { ScrollReveal } from '@/components/scroll-reveal'

export function CtaBand() {
  return (
    <section className="flex min-h-[80svh] items-center py-24">
      <ScrollReveal className="mx-auto px-5 text-center">
        <h2 data-thread-end className="font-serif text-5xl text-foreground md:text-7xl">Réserver ici</h2>
        <GlassButton href="/reserver" className="mt-10">
          Prendre un cours <ArrowRight className="h-4 w-4" />
        </GlassButton>
      </ScrollReveal>
    </section>
  )
}
