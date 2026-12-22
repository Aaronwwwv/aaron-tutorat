import { Hero } from '@/components/site/hero'
import { Arguments } from '@/components/site/arguments'
import { CtaBand } from '@/components/site/cta'
import { GoldThread } from '@/components/site/gold-thread'

export default function HomePage() {
  return (
    <>
      <Hero />
      <GoldThread>
        <Arguments />
        <CtaBand />
      </GoldThread>
    </>
  )
}