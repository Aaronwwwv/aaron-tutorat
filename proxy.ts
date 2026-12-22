import { auth } from '@/lib/auth'

export default auth.middleware({ loginUrl: '/connexion' })

export const config = {
  matcher: ['/admin', '/admin/:path*', '/espace', '/espace/:path*'],
}
