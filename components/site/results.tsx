import { ScrollReveal } from '@/components/scroll-reveal'
import { TrendingUp } from 'lucide-react'

const results = [
  { from: 7, to: 15, label: 'Terminale · Spé Maths' },
  { from: 11, to: 17, label: 'Première · Maths' },
  { from: 8, to: 14, label: 'Seconde · Maths' },
  { from: 13, to: 18, label: 'Prépa · Post-bac' },
]

export function Results() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <ScrollReveal className="mb-14 max-w-2xl">
          <p className="mb-4 flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-gold">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Résultats
          </p>
          <h2 className="text-balance font-serif text-3xl leading-tight text-foreground md:text-4xl">
            Des progressions concrètes, en moyennes de maths.
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {results.map((r, i) => (
            <ScrollReveal
              key={r.label}
              delay={i * 90}
              className="bg-card p-8 transition-colors duration-500 hover:bg-secondary"
            >
              <div className="flex items-center gap-2 text-gold">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs uppercase tracking-[0.18em]">
                  +{r.to - r.from} points
                </span>
              </div>
              <div className="mt-6 flex items-baseline gap-2 font-serif">
                <span className="text-2xl text-muted-foreground line-through decoration-border">
                  {r.from}
                </span>
                <span className="text-muted-foreground" aria-hidden="true">
                  →
                </span>
                <span className="text-5xl text-foreground">{r.to}</span>
                <span className="text-lg text-muted-foreground">/20</span>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">{r.label}</p>
            </ScrollReveal>
          ))}
        </div>
        <ScrollReveal className="mt-6">
          <p className="text-xs text-muted-foreground">
            Résultats individuels observés, ils dépendent de l&apos;implication
            et du travail personnel de chaque élève.
          </p>
        </ScrollReveal>
      </div>
    </section>
  )
}
