import { query } from '@/lib/db'
import { requireProfile } from '@/lib/session'
import { plural } from '@/lib/utils'
import { Download } from 'lucide-react'

export default async function DocumentsPage() {
  const profile = await requireProfile()
  const docs = await query<{ id: string; title: string; created_at: Date }>(
    'select id, title, created_at from documents where student_id = $1 order by created_at desc',
    [profile.id],
  )

  return (
    <>
      <h1 className="font-serif text-3xl text-foreground md:text-4xl">
        {docs.length ? plural(docs.length, 'document') : 'Aucun document pour l’instant'}
      </h1>
      <ul className="mt-10 divide-y divide-gold/15">
        {docs.map((doc) => (
          <li key={doc.id}>
            <a
              href={`/api/documents/${doc.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-6 py-6"
            >
              <span className="min-w-0">
                <span className="block break-words font-serif text-2xl text-foreground transition-colors group-hover:text-gold">{doc.title}</span>
                <span className="mt-1 block text-sm text-foreground/80">
                  {doc.created_at.toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </span>
              <Download className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
