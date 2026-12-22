import type { ReactNode } from 'react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Backdrop } from '@/components/site/backdrop'
import { FooterReveal } from '@/components/site/footer-reveal'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <Backdrop />
      <Backdrop veil />
      <Navbar />
      <FooterReveal footer={<Footer />}>{children}</FooterReveal>
    </div>
  )
}
