import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STATEMENTS = [
  { jp: '鋼', en: 'Steel', copy: 'discipline over noise' },
  { jp: '形', en: 'Form',  copy: 'line. balance. intent.' },
  { jp: '精', en: 'Spirit', copy: 'craft that leaves no excess' },
  { jp: '刃', en: 'Edge',  copy: 'made to endure' },
]

const PHILOSOPHY_TEXT = [
  'Centuries of Japanese craft distilled into one object.',
  'Not made for display alone — though it commands any room.',
  'The blade carries silence. The steel holds memory.',
  'Every fold, every polish, every decision — deliberate.',
]

function StatementRow({ s, i, statementsRef }) {
  const [hovered, setHovered] = useState(false)
  return (
    /* Spring only for the x-translate (transform-only = GPU, no reflow).
       Color/scale handled by CSS transitions — cheaper than FM spring interpolation. */
    <motion.div
      ref={el => statementsRef.current[i] = el}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ x: hovered ? 8 : 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      style={{
        borderBottom: '1px solid rgba(111,115,120,0.1)',
        padding: '2.5rem 0',
        display: 'flex',
        alignItems: 'center',
        gap: '2rem',
        opacity: 0,
        cursor: 'none',
      }}
    >
      {/* Japanese character — CSS transition for scale + color */}
      <div
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '3rem',
          lineHeight: 1,
          minWidth: '3rem',
          textAlign: 'center',
          color: hovered ? 'rgba(122,17,17,0.6)' : 'rgba(122,17,17,0.3)',
          transform: hovered ? 'scale(1.15)' : 'scale(1)',
          transition: 'color 0.3s ease, transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)',
        }}
      >
        {s.jp}
      </div>

      <div>
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.6rem',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          color: '#6f7378',
          marginBottom: '0.4rem',
        }}>
          {s.en}
        </div>
        {/* CSS transition for color — no Framer Motion needed here */}
        <div
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 'clamp(1.1rem, 2vw, 1.6rem)',
            fontStyle: 'italic',
            letterSpacing: '0.02em',
            color: hovered ? '#f2eee8' : '#6f7378',
            transition: 'color 0.3s ease',
          }}
        >
          {s.copy}
        </div>
      </div>
    </motion.div>
  )
}

export default function PhilosophySection() {
  const sectionRef  = useRef()
  const titleRef    = useRef()
  const linesRef    = useRef([])
  const statementsRef = useRef([])
  const quoteRef    = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title reveal
      gsap.fromTo(titleRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: titleRef.current, start: 'top 80%', once: true },
        }
      )

      // Text lines staggered
      linesRef.current.forEach((el, i) => {
        if (!el) return
        gsap.fromTo(el,
          { opacity: 0, x: -30 },
          {
            opacity: 1, x: 0, duration: 1, ease: 'power2.out',
            delay: i * 0.1,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }
        )
      })

      // Statement cards
      statementsRef.current.forEach((el, i) => {
        if (!el) return
        gsap.fromTo(el,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
            delay: i * 0.08,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        )
      })

      gsap.fromTo(quoteRef.current,
        { opacity: 0, scale: 0.97 },
        {
          opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out',
          scrollTrigger: { trigger: quoteRef.current, start: 'top 80%', once: true },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      style={{
        background: '#060608',
        padding: 'clamp(4rem, 10vw, 8rem) 5vw',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background texture */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(ellipse at 80% 50%, rgba(122,17,17,0.04) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
        {/* Section label */}
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.62rem',
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: '#7a1111',
          marginBottom: '3rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <span style={{ display: 'block', width: '30px', height: '1px', background: '#7a1111' }} />
          Philosophy
        </div>

        {/* Main layout — split */}
        <div className="philosophy-grid">
          {/* Left — headline */}
          <div>
            <h2
              ref={titleRef}
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(2rem, 4vw, 4.5rem)',
                fontWeight: 500,
                letterSpacing: '0.06em',
                lineHeight: 1.05,
                color: '#f2eee8',
                opacity: 0,
                marginBottom: '3rem',
              }}
            >
              TRADITION<br />
              REFINED<br />
              <span style={{ color: '#6f7378', fontWeight: 400 }}>THROUGH</span><br />
              MODERN CRAFT
            </h2>

            {/* Philosophy text */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {PHILOSOPHY_TEXT.map((line, i) => (
                <p
                  key={i}
                  ref={el => linesRef.current[i] = el}
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontStyle: i === 1 ? 'italic' : 'normal',
                    fontSize: 'clamp(1rem, 1.5vw, 1.25rem)',
                    fontWeight: 300,
                    color: i === 0 ? '#c8c4be' : '#6f7378',
                    lineHeight: 1.75,
                    opacity: 0,
                  }}
                >
                  {line}
                </p>
              ))}
            </div>

            {/* CTA */}
            <button
              style={{
                marginTop: '3rem',
                padding: '0.9rem 0',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(242,238,232,0.2)',
                color: '#f2eee8',
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.68rem',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                cursor: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                transition: 'border-color 0.3s ease',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#8d7748'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(242,238,232,0.2)'}
            >
              Enter the Archive
              <span style={{ letterSpacing: 0 }}>→</span>
            </button>
          </div>

          {/* Right — statements with spring hover physics */}
          <div>
            {STATEMENTS.map((s, i) => (
              <StatementRow key={s.en} s={s} i={i} statementsRef={statementsRef} />
            ))}
          </div>
        </div>

        {/* Full-width quote */}
        <div
          ref={quoteRef}
          style={{
            marginTop: 'clamp(4rem, 10vw, 10rem)',
            textAlign: 'center',
            padding: 'clamp(2rem, 5vw, 4rem) 0',
            borderTop: '1px solid rgba(111,115,120,0.08)',
            borderBottom: '1px solid rgba(111,115,120,0.08)',
            opacity: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem' }}>
            <div style={{ width: '80px', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(141,119,72,0.4))' }} />
            <p style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 'clamp(1.2rem, 2.5vw, 2.5rem)',
              fontWeight: 400,
              letterSpacing: '0.1em',
              color: '#f2eee8',
              textAlign: 'center',
            }}>
              STEEL AS A SYMBOL OF CONTROL
            </p>
            <div style={{ width: '80px', height: '1px', background: 'linear-gradient(90deg, rgba(141,119,72,0.4), transparent)' }} />
          </div>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '1rem',
            color: '#6f7378',
            marginTop: '1rem',
            letterSpacing: '0.08em',
          }}>
            and identity
          </p>
        </div>
      </div>
    </section>
  )
}
