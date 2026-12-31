import type { Metadata } from 'next'
import { BookingForm } from '@/components/site/booking-form'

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
  const isGroup = stage === 'groupe'

  return (
    <section className="page-start pb-28">
      <div className="mx-auto max-w-2xl px-5 md:px-8">
        <h1 className="font-serif text-4xl text-foreground md:text-5xl">
          {isGroup ? 'Stage en groupe' : 'Ma demande'}
        </h1>
        <p className="mb-10 mt-3 text-foreground/80">Obtenez une réponse sous 24 heures.</p>
        <BookingForm
          defaultMessage={isGroup ? 'Stage en groupe.\nJe veux travailler ' : undefined}
        />
      </div>
    </section>
  )
}
