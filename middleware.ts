import { type NextRequest, NextResponse } from 'next/server'
import { copySupabaseCookies, updateSession } from '@/lib/supabase/proxy'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected =
    pathname.startsWith('/espace') || pathname.startsWith('/admin')

  if (!isProtected) {
    return NextResponse.next()
  }

  const { supabaseResponse, userId, errorMessage } = await updateSession(request)

  const authCookieNames = request.cookies
    .getAll()
    .filter((cookie) => cookie.name.startsWith('sb-'))
    .map((cookie) => cookie.name)

  console.log('[middleware] pathname:', pathname)
  console.log('[middleware] user:', userId ? 'present' : 'null')
  console.log('[middleware] user id:', userId ?? 'none')
  console.log('[middleware] error:', errorMessage ?? 'none')
  console.log('[middleware] auth cookies:', authCookieNames.length ? authCookieNames.join(', ') : 'none')

  if (!userId) {
    const redirect = NextResponse.redirect(new URL('/connexion', request.url))
    copySupabaseCookies(supabaseResponse, redirect)
    return redirect
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/espace', '/espace/:path*'],
}
