import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function HeroSection() {
  const sectionRef    = useRef()
  const headlineRef   = useRef()
  const taglineRef    = useRef()
  const ctaRef        = useRef()
  const scrollHintRef = useRef()
  const videoWrapRef  = useRef()
  const contentRef    = useRef()
  const videoRef      = useRef()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Freeze on last frame when video ends — no loop, no black screen
    const freezeOnEnd = () => { video.currentTime = video.duration - 0.001 }
    video.addEventListener('ended', freezeOnEnd)

    const ctx = gsap.context(() => {
      // ── Entrance timeline — video plays naturally after loader ──
      const tl = gsap.timeline({ delay: 4.2 })

      tl.fromTo(videoWrapRef.current,
        { opacity: 0 },
        {
          opacity: 1, duration: 2.2, ease: 'power2.inOut',
          onStart: () => { video.play().catch(() => {}) },
        }, 0
      )
      tl.fromTo(headlineRef.current,
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' }
      )
      tl.fromTo(taglineRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, '-=0.7'
      )
      tl.fromTo(ctaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=0.6'
      )
      tl.fromTo(scrollHintRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1 }, '-=0.3'
      )

      // ── Content parallax drift ──
      gsap.to(contentRef.current, {
        y: '-8%',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      })
    }, sectionRef)

    return () => {
      ctx.revert()
      video.removeEventListener('ended', freezeOnEnd)
    }
  }, [])

  return (
    <section
      id="hero"
      ref={sectionRef}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100dvh',
        overflow: 'hidden',
        background: '#060608',
      }}
    >
      {/* ── Video background ── */}
      <div
        ref={videoWrapRef}
        style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0 }}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
          }}
        >
          <source src="/hero1.mp4" type="video/mp4" />
        </video>

        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(4,4,8,0.38)',
          mixBlendMode: 'multiply',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(160deg, rgba(10,8,20,0.3) 0%, rgba(5,8,18,0.4) 100%)',
          pointerEvents: 'none',
        }} />
      </div>

      {/* ── Vignette ── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: [
          'linear-gradient(to bottom,  #060608 0%, transparent 32%)',
          'linear-gradient(to top,     #060608 0%, transparent 38%)',
          'linear-gradient(to right,   #060608 0%, transparent 28%)',
          'linear-gradient(to left,    #060608 0%, transparent 28%)',
          'radial-gradient(ellipse 60% 60% at center, rgba(6,6,8,0.3) 0%, transparent 70%)',
        ].join(', '),
      }} />

      {/* ── Hero content ── */}
      <div ref={contentRef} style={{
        position: 'absolute', inset: 0, zIndex: 3,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '0 5vw',
        pointerEvents: 'none',
      }}>
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.62rem', letterSpacing: '0.35em',
          textTransform: 'uppercase', color: '#a01515',
          marginBottom: '2rem',
          display: 'flex', alignItems: 'center', gap: '1.2rem',
        }}>
          <span style={{ width: '32px', height: '1px', background: 'linear-gradient(90deg, transparent, #a01515)', display: 'inline-block' }} />
          龍神 — Dragon God Steel
          <span style={{ width: '32px', height: '1px', background: 'linear-gradient(90deg, #a01515, transparent)', display: 'inline-block' }} />
        </div>

        <h1
          ref={headlineRef}
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 'clamp(3.2rem, 9vw, 9.5rem)',
            fontWeight: 600, letterSpacing: '0.1em',
            lineHeight: 0.88, color: '#f2eee8',
            opacity: 0, marginBottom: '2rem',
          }}
        >
          FORGED<br />
          <span style={{ color: '#6f7378', fontWeight: 400 }}>IN</span>{' '}
          SILENCE
        </h1>

        <p
          ref={taglineRef}
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: 'clamp(1rem, 1.8vw, 1.45rem)',
            color: '#9a9fa5', letterSpacing: '0.05em',
            opacity: 0, maxWidth: '440px',
            lineHeight: 1.65, marginBottom: '3rem',
          }}
        >
          Steel shaped by centuries of intent.<br />
          Every line cuts clean.
        </p>

        <div
          ref={ctaRef}
          style={{
            display: 'flex', gap: '1.2rem',
            alignItems: 'center', justifyContent: 'center',
            opacity: 0, pointerEvents: 'auto', flexWrap: 'wrap',
          }}
        >
          <button
            onClick={() => document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              padding: '1rem 2.8rem', background: 'transparent',
              border: '1px solid rgba(242,238,232,0.4)', color: '#f2eee8',
              fontFamily: "'Outfit', sans-serif", fontSize: '0.68rem',
              letterSpacing: '0.22em', textTransform: 'uppercase',
              transition: 'all 0.4s ease', cursor: 'none',
            }}
            onMouseEnter={e => {
              e.target.style.background = 'rgba(242,238,232,0.08)'
              e.target.style.borderColor = 'rgba(242,238,232,0.7)'
            }}
            onMouseLeave={e => {
              e.target.style.background = 'transparent'
              e.target.style.borderColor = 'rgba(242,238,232,0.4)'
            }}
          >
            View Collection
          </button>

          <button
            onClick={() => document.querySelector('#craft')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              padding: '1rem 2rem', background: 'transparent',
              border: 'none', color: '#6f7378',
              fontFamily: "'Outfit', sans-serif", fontSize: '0.68rem',
              letterSpacing: '0.22em', textTransform: 'uppercase',
              cursor: 'none', display: 'flex', alignItems: 'center',
              gap: '0.8rem', transition: 'color 0.3s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#f2eee8'}
            onMouseLeave={e => e.currentTarget.style.color = '#6f7378'}
          >
            <span style={{ width: '24px', height: '1px', background: 'currentColor', display: 'inline-block' }} />
            Explore Craft
          </button>
        </div>
      </div>

      {/* ── Scroll hint ── */}
      <div
        ref={scrollHintRef}
        className="hero-scroll-hint"
        style={{
          position: 'absolute', bottom: '3rem', right: '4vw',
          zIndex: 4, display: 'flex', flexDirection: 'column',
          alignItems: 'center', gap: '0.8rem',
          opacity: 0, pointerEvents: 'none',
        }}
      >
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.55rem', letterSpacing: '0.25em',
          textTransform: 'uppercase', color: '#6f7378',
          writingMode: 'vertical-rl',
        }}>
          Scroll
        </div>
        <ScrollIndicator />
      </div>
    </section>
  )
}

function ScrollIndicator() {
  return (
    <div style={{
      width: '1px', height: '60px',
      background: 'linear-gradient(to bottom, #3a3a3a, transparent)',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0,
        width: '100%', height: '40%',
        background: '#8d7748',
        animation: 'scrollDrop 1.8s ease-in-out infinite',
      }} />
      <style>{`
        @keyframes scrollDrop {
          0%   { top: -40%; opacity: 1; }
          80%  { opacity: 0.3; }
          100% { top: 140%; opacity: 0; }
        }
        @media (max-width: 768px) {
          .hero-scroll-hint { display: none !important; }
          .hero-subtitle-label { display: none; }
        }
      `}</style>
    </div>
  )
}
