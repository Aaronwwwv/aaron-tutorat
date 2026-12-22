import type { Metadata } from 'next'
import { BookingForm } from '@/components/site/booking-form'
import { groupWeeks } from '@/lib/stages'

export const metadata: Metadata = {
  title: 'Réserver | Aaron, cours particuliers',
  description: 'Demande de cours particulier en maths ou physique-chimie. Réponse par e-mail, paiement par facture.',
}

export default async function ReserverPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string | string[] }>
}) {
  const { stage } = await searchParams
  const week = groupWeeks.find((w) => w.id === stage)

  return (
    <section className="page-start pb-28">
      <div className="mx-auto max-w-2xl px-5 md:px-8">
        <h1 className="font-serif text-4xl text-foreground md:text-5xl">
          {week ? `Stage en groupe, ${week.label.toLowerCase()}` : 'Ma demande'}
        </h1>
        <p className="mb-10 mt-3 text-foreground/80">Obtenez une réponse sous 24 heures.</p>
        <BookingForm
          defaultMessage={
            week
              ? `Stage en groupe, ${week.label.toLowerCase()} 2027.\nJe veux travailler `
              : undefined
          }
        />
      </div>
    </section>
  )
}
