import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query } from '@/lib/db'

export type Profile = { id: string; email: string; full_name: string | null; role: 'student' | 'admin' }

export async function findProfile(id: string) {
  const [profile] = await query<Profile>('select id, email, full_name, role from profiles where id = $1', [id])
  return profile ?? null
}

// Anyone can open an account on the auth server: only a profile, created by an invitation, gives access.
export const getProfile = cache(async () => {
  const { data } = await auth.getSession()
  return data?.user ? findProfile(data.user.id) : null
})

export async function requireProfile() {
  return (await getProfile()) ?? redirect('/connexion')
}

export async function requireAdminPage() {
  const profile = await requireProfile()
  return profile.role === 'admin' ? profile : redirect('/espace/agenda')
}

// For the API: the error to send back, or null when the caller is the admin.
export async function denyUnlessAdmin() {
  const profile = await getProfile()
  if (!profile) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })
  if (profile.role !== 'admin') return NextResponse.json({ error: 'Accès refusé.' }, { status: 403 })
  return null
}
