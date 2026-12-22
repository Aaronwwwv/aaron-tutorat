import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { getProfile } from '@/lib/session'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const profile = await getProfile()
  if (!profile) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })

  // A student only gets their own files. Same answer whether the file is missing or someone else's.
  const [doc] = await query<{ title: string; file: Buffer }>(
    'select title, file from documents where id::text = $1 and (student_id = $2 or $3)',
    [(await params).id, profile.id, profile.role === 'admin'],
  )
  if (!doc) return NextResponse.json({ error: 'Document introuvable.' }, { status: 404 })

  return new Response(new Uint8Array(doc.file), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename*=UTF-8\'\'${encodeURIComponent(doc.title)}.pdf`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
