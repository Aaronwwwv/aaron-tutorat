import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { FileText, Download } from 'lucide-react'

export default async function DocumentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: docs } = await supabase
    .from('documents')
    .select('*')
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-foreground">Documents</h1>
      <p className="mt-2 text-sm text-muted-foreground">Polycopiés et exercices partagés par Aaron.</p>

      <section className="mt-10">
        {!docs?.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card py-16 text-center">
            <FileText className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Aucun document pour l'instant.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {docs.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{doc.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(doc.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <a
                  href={doc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full border border-gold/40 px-4 py-1.5 text-xs text-gold transition-all hover:bg-gold hover:text-gold-foreground"
                >
                  <Download className="h-3 w-3" />
                  Télécharger
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
