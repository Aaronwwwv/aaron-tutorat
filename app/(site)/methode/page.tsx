import type { Metadata } from 'next'
import { ScrollReveal } from '@/components/scroll-reveal'
import { CtaBand } from '@/components/site/cta'

export const metadata: Metadata = {
  title: 'Méthode | Aaron, cours particuliers',
  description:
    'Diagnostic, reprise des notions, exercices progressifs et autonomie. Maths et physique-chimie, du collège au post-bac.',
}

const steps = [
  { title: 'Le diagnostic', text: 'On remonte à la notion qui bloque, souvent bien avant le chapitre en cours.' },
  { title: 'Les bases', text: 'On les reprend jusqu’à ce que ça tienne.' },
  { title: 'Les exercices', text: 'On applique, puis on raisonne, et la difficulté monte à ton rythme.' },
  { title: 'L’autonomie', text: 'Tu repars avec une méthode de travail qui marche sans moi.' },
]

const facts = [
  { value: '20/20', label: 'au bac de maths' },
  { value: '19/20', label: 'au bac de philo' },
  { value: '18/20', label: 'au bac de physique' },
  { value: 'ESILV', label: 'ingénierie financière' },
]

export default function MethodePage() {
  return (
    <>
      <section className="page-start">
        <h1 className="sr-only">Méthode</h1>
        <ol className="mx-auto max-w-6xl space-y-20 px-5 md:space-y-28 md:px-8">
          {steps.map((step, i) => (
            <ScrollReveal key={step.title} as="li" className="grid grid-cols-[3.5rem_1fr] items-baseline md:grid-cols-[8rem_1fr]">
              <span className="font-serif text-3xl text-gold md:text-5xl">{i + 1}</span>
              <div>
                <h2 className="font-serif text-4xl text-foreground md:text-5xl">{step.title}</h2>
                <p className="mt-3 text-lg text-foreground/80">{step.text}</p>
              </div>
            </ScrollReveal>
          ))}
        </ol>
      </section>

      <section className="py-24 md:py-32">
        <div className="facts-band">
          <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-x-6 gap-y-5 px-5 py-6 md:flex md:justify-between md:px-8">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse md:flex-row-reverse md:items-baseline md:gap-3">
                <dt className="text-sm text-foreground/75">{f.label}</dt>
                <dd className="font-serif text-2xl text-foreground">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
