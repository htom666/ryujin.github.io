import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const TESTIMONIALS = [
  {
    quote: 'Balanced in hand and flawless in finish. I have held blades from three continents — none carry silence like this one.',
    name: 'M. Nakamura',
    title: 'Private Collector, Tokyo',
    number: '— Kage No. 01',
    year: '2024',
  },
  {
    quote: 'The blade catches light like water. I set it in the stand expecting to look at it. Instead it looked back.',
    name: 'P. Ashworth',
    title: 'Martial Arts Instructor, London',
    number: '— Ryujin Eclipse',
    year: '2024',
  },
  {
    quote: 'You feel the craft before you understand it. Something in the grip, the weight, the way it moves through air — it is not furniture. It is a position.',
    name: 'A. Demir',
    title: 'Gallery Director, Istanbul',
    number: '— Obsidian Edge',
    year: '2023',
  },
  {
    quote: 'The hamon line is extraordinary — every inspection finds new detail. The polisher worked this edge for four hundred hours. You believe it.',
    name: 'T. Bergström',
    title: 'Museum Curator, Stockholm',
    number: '— Moonline Steel',
    year: '2025',
  },
]

function TestimonialCard({ testimonial, index }) {
  const cardRef = useRef()

  useEffect(() => {
    gsap.fromTo(cardRef.current,
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        delay: index * 0.15,
        scrollTrigger: { trigger: cardRef.current, start: 'top 85%', once: true },
      }
    )
  }, [index])

  /* Double-Bezel: outer shell (hairline border) + inner core (inset highlight) */
  return (
    <div
      ref={cardRef}
      style={{
        opacity: 0,
        border: '1px solid rgba(111,115,120,0.12)',
        background: 'rgba(255,255,255,0.008)',
        position: 'relative',
        cursor: 'none',
        transition: 'border-color 0.4s ease, background 0.4s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(141,119,72,0.25)'
        e.currentTarget.style.background  = 'rgba(141,119,72,0.015)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'rgba(111,115,120,0.12)'
        e.currentTarget.style.background  = 'rgba(255,255,255,0.008)'
      }}
    >
      {/* Inner core with inset highlight — machined hardware feel */}
      <div style={{
        margin: '5px',
        padding: '2.5rem',
        border: '1px solid rgba(111,115,120,0.05)',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.012) 0%, transparent 55%)',
        position: 'relative',
      }}>
        {/* Inset top-left highlight accent */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: '50%',
          height: '1px',
          background: 'linear-gradient(90deg, rgba(141,119,72,0.18), transparent)',
          pointerEvents: 'none',
        }} />

        {/* Quote mark */}
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '3.5rem',
          color: 'rgba(141,119,72,0.1)',
          lineHeight: 0.7,
          marginBottom: '1.4rem',
          fontWeight: 300,
        }}>
          "
        </div>

        {/* Quote text */}
        <p style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic',
          fontSize: 'clamp(1rem, 1.4vw, 1.2rem)',
          fontWeight: 300,
          color: '#c8c4be',
          lineHeight: 1.85,
          marginBottom: '2rem',
          minHeight: '100px',
        }}>
          {testimonial.quote}
        </p>

        {/* Attribution */}
        <div style={{
          borderTop: '1px solid rgba(111,115,120,0.08)',
          paddingTop: '1.4rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
        }}>
          <div>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '0.75rem',
              fontWeight: 500,
              letterSpacing: '0.12em',
              color: '#f2eee8',
              marginBottom: '0.3rem',
            }}>
              {testimonial.name}
            </div>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.58rem',
              letterSpacing: '0.15em',
              color: '#6f7378',
              textTransform: 'uppercase',
            }}>
              {testimonial.title}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: '0.8rem',
              color: '#8d7748',
              marginBottom: '0.25rem',
            }}>
              {testimonial.number}
            </div>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.55rem',
              letterSpacing: '0.15em',
              color: '#5a5e63',
            }}>
              {testimonial.year}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TestimonialsSection() {
  const sectionRef = useRef()
  const titleRef   = useRef()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: titleRef.current, start: 'top 80%', once: true },
        }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      style={{
        background: '#060608',
        padding: 'clamp(5rem, 12vw, 12rem) 5vw',
        position: 'relative',
      }}
    >
      {/* Decorative gradient */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(141,119,72,0.3), transparent)',
      }} />

      {/* Bottom fade — blends cleanly into next section */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: '100px',
        background: 'linear-gradient(to bottom, transparent, #060608)',
        pointerEvents: 'none',
        zIndex: 2,
      }} />

      <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
        {/* Header */}
        <div className="testimonials-header-grid">
          <div>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.62rem',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#8d7748',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}>
              <span style={{ display: 'block', width: '30px', height: '1px', background: '#8d7748' }} />
              Collector Notes
            </div>

            <h2
              ref={titleRef}
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(1.8rem, 3.5vw, 3.5rem)',
                fontWeight: 500,
                letterSpacing: '0.06em',
                lineHeight: 1.05,
                color: '#f2eee8',
                opacity: 0,
              }}
            >
              THOSE WHO<br />
              CHOSE<br />
              <span style={{ color: '#6f7378', fontWeight: 300 }}>WITH INTENT</span>
            </h2>
          </div>

          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '1.1rem',
            color: '#6f7378',
            lineHeight: 1.8,
            maxWidth: '500px',
            alignSelf: 'flex-end',
          }}>
            These are not reviews. They are statements from collectors — archived because they said something true.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, i) => (
            <TestimonialCard key={i} testimonial={t} index={i} />
          ))}
        </div>

        {/* Archive note */}
        <div style={{
          marginTop: '4rem',
          textAlign: 'center',
          padding: '2rem 0',
        }}>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '0.9rem',
            color: '#5a5e63',
            letterSpacing: '0.06em',
          }}>
            Archive — Volume I, 2023–2025
          </p>
        </div>
      </div>
    </section>
  )
}
