// Stop the build rather than put online a site whose contact form cannot send.
for (const name of ['CONTACT_EMAIL', 'NEXT_PUBLIC_WHATSAPP_PHONE']) {
  if (process.env.NODE_ENV === 'production' && !process.env[name]) throw new Error(`Variable ${name} manquante (voir .env.example)`)
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
