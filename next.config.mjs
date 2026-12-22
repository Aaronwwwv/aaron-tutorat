// Stop the build rather than put online a site that cannot work.
for (const name of ['CONTACT_EMAIL', 'NEXT_PUBLIC_WHATSAPP_PHONE', 'DATABASE_URL', 'NEON_AUTH_BASE_URL', 'NEON_AUTH_COOKIE_SECRET']) {
  if (process.env.NODE_ENV === 'production' && !process.env[name]) throw new Error(`Variable ${name} manquante (voir .env.example)`)
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '4.3mb' } }, // PDF uploads
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
