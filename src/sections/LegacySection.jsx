import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const POETRY = [
  { text: 'To hold one', size: 'lg' },
  { text: 'is to inherit',   size: 'xl' },
  { text: 'a decision',      size: 'md' },
  { text: 'made in fire',    size: 'xl' },
  { text: '— before you were born.',   size: 'sm' },
]

const PILLARS = [
  {
    jp: '道',
    word: 'Discipline',
    body: 'The katana does not tolerate ambiguity. To wield one — even in study — demands full presence. This is the first lesson.',
  },
  {
    jp: '形',
    word: 'Form',
    body: 'Centuries of refinement reduced to geometry. The sori, the nagasa, the balance point — each dimension is a solution to a problem long since understood.',
  },
  {
    jp: '血',
    word: 'Lineage',
    body: 'Every smith signs their work. Every blade carries the mark of its maker. You do not buy steel — you inherit a name and all that name has earned.',
  },
  {
    jp: '均',
    word: 'Balance',
    body: 'Held at the point of perfect balance, the blade feels weightless. This is not coincidence — it is the result of hundreds of micro-decisions working in unison.',
  },
]

export default function LegacySection() {
  const sectionRef  = useRef()
  const poetryRef   = useRef()
  const pillarsRef  = useRef([])
  const videoRef    = useRef()

  // Scroll-driven video — currentTime follows scroll, RAF-throttled to avoid decode lag
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.pause()

    let st
    let rafId = null
    let targetTime = 0

    const init = () => {
      video.currentTime = 0
      st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=60%',          // shorter range → video plays faster as you scroll
        scrub: true,
        onUpdate: (self) => {
          if (!video.duration) return
          targetTime = self.progress * video.duration
          if (!rafId) {
            rafId = requestAnimationFrame(() => {
              video.currentTime = targetTime
              rafId = null
            })
          }
        },
      })
    }

    if (video.readyState >= 1) {
      init()
    } else {
      video.addEventListener('loadedmetadata', init, { once: true })
    }

    return () => {
      st?.kill()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Poetry lines — dramatic reveal one by one
      const lines = poetryRef.current?.querySelectorAll('.poetry-line')
      if (lines) {
        gsap.fromTo(Array.from(lines),
          { opacity: 0, y: 50 },
          {
            opacity: 1, y: 0,
            stagger: 0.2,
            duration: 1.4,
            ease: 'power3.out',
            scrollTrigger: { trigger: poetryRef.current, start: 'top 75%', once: true },
          }
        )
      }

      // Parallax on poetry
      gsap.to(poetryRef.current, {
        y: -100,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      })

      // Pillars
      pillarsRef.current.forEach((el, i) => {
        if (!el) return
        gsap.fromTo(el,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
            delay: i * 0.1,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="legacy"
      ref={sectionRef}
      style={{
        background: '#060608',
        padding: 'clamp(4rem, 10vw, 8rem) 5vw',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Background video */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}>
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
            objectPosition: 'center',
          }}
        >
          <source src="/before.mp4" type="video/mp4" />
        </video>
        {/* Darken + desaturate via overlays — no filter on video */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(6,6,8,0.72)',
          mixBlendMode: 'multiply',
        }} />
        {/* Edge fades — fade to unified bg color so no seam with adjacent sections */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: [
            'linear-gradient(to bottom, #060608 0%, rgba(6,6,8,0.6) 12%, transparent 30%, transparent 75%, #060608 100%)',
            'linear-gradient(to right,  #060608 0%, transparent 15%, transparent 85%, #060608 100%)',
          ].join(', '),
        }} />
      </div>

      {/* Faint watermark characters */}
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '-5%',
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: 'clamp(8rem, 20vw, 20rem)',
        color: 'rgba(111,115,120,0.025)',
        lineHeight: 1,
        pointerEvents: 'none',
        userSelect: 'none',
        letterSpacing: '0.05em',
        zIndex: 1,
      }}>
        龍<br />神
      </div>

      <div style={{ maxWidth: '1440px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Section label */}
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.62rem',
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: '#8d7748',
          marginBottom: '4rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <span style={{ display: 'block', width: '30px', height: '1px', background: '#8d7748' }} />
          Legacy & Symbolism
        </div>

        {/* Poetry block */}
        <div ref={poetryRef} style={{ marginBottom: 'clamp(3rem, 8vw, 6rem)' }}>
          {POETRY.map((line, i) => {
            const sizeMap = { sm: 'clamp(1rem, 2vw, 2rem)', md: 'clamp(2rem, 4vw, 4rem)', lg: 'clamp(2.5rem, 5vw, 5.5rem)', xl: 'clamp(3rem, 7vw, 8rem)' }
            return (
              <div
                key={i}
                className={[
                  'poetry-line',
                  i === 0 ? 'poetry-line-indent-lg' : '',
                  i === 2 ? 'poetry-line-indent-md' : '',
                  i === 4 ? 'poetry-line-indent-xl' : '',
                ].join(' ').trim()}
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontStyle: i % 2 === 0 ? 'normal' : 'italic',
                  fontWeight: 300,
                  fontSize: sizeMap[line.size],
                  color: i === 1 || i === 3 ? '#f2eee8' : '#6f7378',
                  lineHeight: 1.1,
                  marginBottom: '0.2em',
                  paddingLeft: i === 0 ? '20vw' : i === 2 ? '10vw' : i === 4 ? '25vw' : '0',
                  opacity: 0,
                }}
              >
                {line.text}
              </div>
            )
          })}
        </div>

        {/* Pillars grid */}
        <div className="legacy-pillars-grid">
          {PILLARS.map((p, i) => (
            <div
              key={p.word}
              ref={el => pillarsRef.current[i] = el}
              className="legacy-pillar"
              style={{
                padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2.5rem)',
                borderLeft: i === 0 ? '1px solid rgba(111,115,120,0.12)' : 'none',
                borderRight: '1px solid rgba(111,115,120,0.12)',
                opacity: 0,
                position: 'relative',
              }}
            >
              <div style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '4rem',
                color: 'rgba(141,119,72,0.12)',
                lineHeight: 1,
                marginBottom: '1.5rem',
                letterSpacing: '0.05em',
              }}>
                {p.jp}
              </div>
              <h3 style={{
                fontFamily: "'Cinzel', serif",
                fontSize: '0.85rem',
                fontWeight: 500,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#f2eee8',
                marginBottom: '1.2rem',
              }}>
                {p.word}
              </h3>
              <p style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '0.95rem',
                fontWeight: 300,
                color: '#6f7378',
                lineHeight: 1.8,
              }}>
                {p.body}
              </p>
            </div>
          ))}
        </div>

        {/* Closing line */}
        <div style={{
          marginTop: '4rem',
          textAlign: 'center',
        }}>
          <p style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 'clamp(0.8rem, 1.5vw, 1.2rem)',
            letterSpacing: '0.35em',
            textTransform: 'uppercase',
            color: '#6f7378',
          }}>
            measured in steel · defined in silence · carried with intent
          </p>
        </div>
      </div>
    </section>
  )
}
