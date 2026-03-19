import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'

const BRAND = 'RYUJIN'

export default function Loader({ onComplete }) {
  const [phase, setPhase] = useState('blade') // blade → brand → out
  const lineRef   = useRef()
  const lettersRef = useRef([])
  const subtitleRef = useRef()
  const containerRef = useRef()

  useEffect(() => {
    document.body.classList.add('loading')

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.remove('loading')
        onComplete?.()
      },
    })

    // Phase 1: Blade line sweeps in
    tl.to(lineRef.current, {
      scaleX: 1,
      duration: 1.6,
      ease: 'power3.inOut',
    }, 0.4)

    // Phase 2: Letters reveal staggered
    tl.to(lettersRef.current, {
      y: 0,
      opacity: 1,
      stagger: 0.06,
      duration: 0.7,
      ease: 'power3.out',
    }, 1.6)

    // Subtitle fade
    tl.to(subtitleRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
    }, 2.2)

    // Pause on brand, then fade out
    tl.to(containerRef.current, {
      opacity: 0,
      duration: 0.9,
      ease: 'power2.inOut',
    }, 3.6)

    return () => tl.kill()
  }, [onComplete])

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#060608',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '2rem',
      }}
    >
      {/* Blade line reveal */}
      <div style={{ position: 'relative', width: '340px', marginBottom: '1.5rem' }}>
        <div
          ref={lineRef}
          style={{
            width: '100%',
            height: '1px',
            background: 'linear-gradient(90deg, transparent 0%, #9a9fa5 20%, #f2eee8 50%, #8d7748 80%, transparent 100%)',
            transformOrigin: 'left center',
            transform: 'scaleX(0)',
          }}
        />
        {/* Glint dot that travels the line */}
        <div style={{
          position: 'absolute',
          top: '-2px',
          left: '50%',
          width: '4px',
          height: '4px',
          borderRadius: '50%',
          background: '#ffffff',
          boxShadow: '0 0 12px 4px rgba(255,255,255,0.6)',
          transform: 'translateX(-50%)',
        }} />
      </div>

      {/* Brand name — letter by letter */}
      <div style={{ display: 'flex', gap: '0.12em', overflow: 'hidden' }}>
        {BRAND.split('').map((char, i) => (
          <span
            key={i}
            ref={el => lettersRef.current[i] = el}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: '#f2eee8',
              display: 'block',
              transform: 'translateY(100%)',
              opacity: 0,
            }}
          >
            {char}
          </span>
        ))}
      </div>

      {/* Subtitle */}
      <p
        ref={subtitleRef}
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic',
          fontSize: 'clamp(0.8rem, 1.5vw, 1rem)',
          color: '#6f7378',
          letterSpacing: '0.2em',
          opacity: 0,
          transform: 'translateY(8px)',
        }}
      >
        forged in silence
      </p>

      {/* Percentage counter (decorative) */}
      <div style={{
        position: 'absolute',
        bottom: '3rem',
        right: '4rem',
        fontFamily: "'Outfit', sans-serif",
        fontSize: '0.65rem',
        letterSpacing: '0.2em',
        color: '#3a3a3a',
      }}>
        LOADING EXPERIENCE
      </div>
    </div>
  )
}
