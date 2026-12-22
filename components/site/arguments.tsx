import { ScrollReveal } from '@/components/scroll-reveal'

const items = ['On cherche ce qui bloque', 'On le retravaille', 'Puis tu avances seul']

export function Arguments() {
  return (
    <section className="py-28 md:py-40">
      <div className="mx-auto max-w-6xl space-y-40 px-5 md:space-y-56 md:px-8">
        {items.map((title, i) => (
          <ScrollReveal key={title} as="article" className={i % 2 ? 'md:ml-auto md:w-1/2' : 'md:w-1/2'}>
            <h2 className="font-serif text-4xl leading-tight text-foreground md:text-5xl">
              <span data-thread className="inline-block md:whitespace-nowrap">{title}</span>
            </h2>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}
