import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

// Components
import Loader       from './components/Loader'
import Navigation   from './components/Navigation'
import CustomCursor from './components/CustomCursor'
import Footer       from './components/Footer'

// Sections
import HeroSection          from './sections/HeroSection'
import PhilosophySection    from './sections/PhilosophySection'
import CraftsmanshipSection from './sections/CraftsmanshipSection'
import CollectionSection    from './sections/CollectionSection'
import ForgeSection         from './sections/ForgeSection'
import LegacySection        from './sections/LegacySection'
import ConfiguratorSection  from './sections/ConfiguratorSection'
import TestimonialsSection  from './sections/TestimonialsSection'
import FinalCTASection      from './sections/FinalCTASection'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false)
  const lenisRef = useRef(null)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    })

    lenisRef.current = lenis

    // Connect Lenis to GSAP ticker
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000)
    })
    gsap.ticker.lagSmoothing(0)

    // Sync ScrollTrigger with Lenis
    lenis.on('scroll', ScrollTrigger.update)

    return () => {
      lenis.destroy()
    }
  }, [])

  const handleLoadComplete = () => {
    setIsLoaded(true)
    // Refresh ScrollTrigger after content loads
    setTimeout(() => ScrollTrigger.refresh(), 200)
  }

  return (
    <>
      {/* Film grain overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Custom cursor */}
      <CustomCursor />

      {/* Cinematic loader */}
      <AnimatePresence mode="wait">
        {!isLoaded && (
          <Loader key="loader" onComplete={handleLoadComplete} />
        )}
      </AnimatePresence>

      {/* Main site */}
      <div
        style={{
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 1s ease',
        }}
      >
        <Navigation />

        <main>
          <HeroSection />
          <PhilosophySection />
          <CraftsmanshipSection />
          <CollectionSection />
          <ForgeSection />
          <LegacySection />
          <ConfiguratorSection />
          <TestimonialsSection />
          <FinalCTASection />
        </main>

        <Footer />
      </div>
    </>
  )
}
