import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'
import { ScrollReveal } from '@/components/scroll-reveal'
import { CtaBand } from '@/components/site/cta'
import { groupWeeks } from '@/lib/stages'

export const metadata: Metadata = {
  title: 'Stage intensif | Aaron, cours particuliers',
  description:
    'Stage de maths et physique en groupe pendant les vacances de février 2027, 6 élèves maximum. Stages individuels aussi.',
}

const solo = [
  { name: 'Du lundi au vendredi', hours: '15 h', price: '540 €' },
  { name: 'Du lundi au dimanche', hours: '21 h', price: '710 €' },
]

export default function StageIntensifPage() {
  return (
    <>
      <section className="page-start">
        <h1 className="sr-only">Stage intensif</h1>
        <div id="groupe" className="mx-auto max-w-6xl px-5 md:px-8">
          <ScrollReveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-gold">Vacances de février 2027</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-foreground md:text-6xl">
                Maths/physique,
                <br />
                en groupe
              </h2>
            </div>
            <p className="font-serif text-5xl text-gold md:text-6xl">
              375 €<span className="ml-2 font-sans text-base text-foreground/80">les 15 h</span>
            </p>
          </ScrollReveal>

          <ScrollReveal className="mt-10">
            <p className="text-lg text-foreground/80">
              6 élèves maximum, 3 h par jour, polycopié fourni.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              {groupWeeks.map((w) => (
                <GlassButton key={w.id} href={`/reserver?stage=${w.id}`}>
                  {w.label} <ArrowRight className="h-4 w-4" />
                </GlassButton>
              ))}
            </div>
            <p className="mt-6 text-sm text-foreground/75">
              Vous recevrez le lieu et les horaires.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="py-28 md:py-40">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <ScrollReveal>
            <h2 className="font-serif text-4xl text-foreground md:text-6xl">En individuel</h2>
            <p className="mt-4 text-lg text-foreground/80">Un programme construit pour un seul élève, supports imprimés compris.</p>
          </ScrollReveal>
          <div className="mt-14 space-y-12">
            {solo.map((s) => (
              <ScrollReveal key={s.name} className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <p className="text-xl text-foreground">
                  {s.name} <span className="ml-3 text-foreground/75">{s.hours}</span>
                </p>
                <div className="flex items-center gap-8">
                  <p className="font-serif text-4xl text-gold">{s.price}</p>
                  <GlassButton href="/reserver">Demander</GlassButton>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
