import type { Metadata } from 'next'
import { GlassButton } from '@/components/site/glass-button'
import { ScrollReveal } from '@/components/scroll-reveal'
import { CtaBand } from '@/components/site/cta'

export const metadata: Metadata = {
  title: 'Tarifs | Aaron, cours particuliers',
  description: 'Cours particuliers : 40 €/h en présentiel, 30 €/h en visio. Paiement par facture.',
}

const plans = [
  { name: 'Présentiel', price: '40 €', perk: 'En face à face, avec les supports papier' },
  { name: 'Visio', price: '30 €', perk: 'Sur un tableau diffusé, avec les supports numériques' },
]

export default function TarifsPage() {
  return (
    <>
      <section className="page-start">
        <h1 className="sr-only">Tarifs</h1>
        <div className="mx-auto max-w-6xl space-y-20 px-5 md:space-y-28 md:px-8">
          {plans.map((plan) => (
            <ScrollReveal key={plan.name} className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-serif text-4xl text-foreground md:text-5xl">{plan.name}</h2>
                <p className="mt-3 text-foreground/80">{plan.perk}</p>
              </div>
              <div className="flex items-center gap-8">
                <p className="font-serif text-5xl text-gold md:text-6xl">
                  {plan.price}
                  <span className="ml-2 font-sans text-base text-foreground/80">/ heure</span>
                </p>
                <GlassButton href="/reserver">Réserver</GlassButton>
              </div>
            </ScrollReveal>
          ))}
          <ScrollReveal>
            <p className="text-foreground/80">Vous réglez par facture, après les séances.</p>
          </ScrollReveal>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
