import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)


const STAGES = [
  {
    num: '01',
    name: 'Tamahagane',
    jp: '玉鋼',
    color: '#c04010',
    desc: 'Raw steel smelted from iron sand and charcoal over 72 hours. The tatara furnace reaches 1,500°C. Only the finest bloom is selected — dense, impurity-free, precise.',
    duration: '72 hours',
    temp: '1,500°C',
  },
  {
    num: '02',
    name: 'Heating',
    jp: '加熱',
    color: '#e06010',
    desc: 'Steel is heated to a precise orange-white. Each cycle is read by eye — not instrument. A master smith knows the exact moment from the color alone.',
    duration: '8 cycles',
    temp: '900–1,100°C',
  },
  {
    num: '03',
    name: 'Hammering',
    jp: '鍛造',
    color: '#d05008',
    desc: 'Struck with precise repetition. Each blow consolidates the grain, drives out inclusions, and begins to form the characteristic curve — the sori.',
    duration: '3–5 days',
    temp: '—',
  },
  {
    num: '04',
    name: 'Folding',
    jp: '折り返し',
    color: '#c03a06',
    desc: 'Steel is folded 16 times — creating 65,536 layers. This eliminates air pockets and distributes carbon evenly, producing a blade that will not splinter.',
    duration: '1–2 days',
    temp: '—',
  },
  {
    num: '05',
    name: 'Clay Quench',
    jp: '土置き',
    color: '#60a0d0',
    desc: 'Refractory clay is applied in layers — thick on the spine, thin at the edge. The blade is heated and plunged into water. In seconds, the hamon is born.',
    duration: '8 minutes',
    temp: '25°C water',
  },
  {
    num: '06',
    name: 'Polishing',
    jp: '研磨',
    color: '#a0b0c0',
    desc: 'Fourteen progressively finer stones. 100–400 hours of work. The polisher reveals the hamon, brings up the kissaki, and coaxes the reflection from raw steel.',
    duration: '100–400 hours',
    temp: '—',
  },
  {
    num: '07',
    name: 'Assembly',
    jp: '組み立て',
    color: '#8d7748',
    desc: 'Tsuba, habaki, seppa, tsuka — each component fitted by hand. The balance point is tested, adjusted, retested. Nothing is glued. Everything is held by precision.',
    duration: '2–3 days',
    temp: '—',
  },
  {
    num: '08',
    name: 'Final Inspection',
    jp: '検査',
    color: '#f2eee8',
    desc: 'The blade passes a final 48-hour inspection. Edge geometry measured to 0.01mm. The forge master signs each blade with their personal mark, accepting full responsibility.',
    duration: '48 hours',
    temp: '—',
  },
]

function StageCard({ stage, index, isActive, onClick }) {
  const cardRef = useRef()

  useEffect(() => {
    gsap.fromTo(cardRef.current,
      { opacity: 0, x: index % 2 === 0 ? -40 : 40 },
      {
        opacity: 1, x: 0, duration: 0.9, ease: 'power2.out',
        delay: index * 0.05,
        scrollTrigger: { trigger: cardRef.current, start: 'top 88%', once: true },
      }
    )
  }, [index])

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      style={{
        opacity: 0,
        padding: '2rem',
        border: `1px solid ${isActive ? stage.color + '40' : 'rgba(111,115,120,0.08)'}`,
        cursor: 'none',
        transition: 'all 0.4s ease',
        background: isActive ? `${stage.color}06` : 'transparent',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Number */}
      <div style={{
        fontFamily: "'Cinzel', serif",
        fontSize: '0.7rem',
        letterSpacing: '0.2em',
        color: stage.color + 'aa',
        marginBottom: '1rem',
      }}>
        {stage.num}
      </div>

      {/* Names */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{
          fontFamily: "'Cinzel', serif",
          fontSize: '1.1rem',
          fontWeight: 400,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: isActive ? '#f2eee8' : '#9a9fa5',
          marginBottom: '0.3rem',
          transition: 'color 0.3s ease',
        }}>
          {stage.name}
        </h3>
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '0.9rem',
          color: stage.color + '80',
          letterSpacing: '0.05em',
        }}>
          {stage.jp}
        </div>
      </div>

      {/* Detail (shown when active) */}
      {isActive && (
        <div style={{ animation: 'fadeIn 0.4s ease' }}>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '0.95rem',
            color: '#9a9fa5',
            lineHeight: 1.75,
            marginBottom: '1.2rem',
          }}>
            {stage.desc}
          </p>
          <div style={{ display: 'flex', gap: '2rem' }}>
            {[['Duration', stage.duration], ['Temperature', stage.temp]].map(([label, val]) => val !== '—' && (
              <div key={label}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: '0.55rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6f7378', marginBottom: '0.2rem' }}>
                  {label}
                </div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '0.9rem', color: stage.color + 'cc' }}>
                  {val}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom glow line */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '1px',
        background: isActive ? `linear-gradient(90deg, transparent, ${stage.color}, transparent)` : 'transparent',
        transition: 'background 0.5s ease',
      }} />
    </div>
  )
}

export default function ForgeSection() {
  const sectionRef = useRef()
  const titleRef   = useRef()
  const [activeStage, setActiveStage] = useState(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current,
        { opacity: 0, y: 50 },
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
      id="forge"
      ref={sectionRef}
      style={{
        background: '#060608',
        padding: 'clamp(3rem, 8vw, 6rem) 5vw clamp(4rem, 10vw, 8rem)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Warm radial glow — forge fire */}
      <div style={{
        position: 'absolute',
        bottom: '-20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '80vw',
        height: '60vh',
        background: 'radial-gradient(ellipse at center, rgba(180,60,10,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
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

      <div style={{ maxWidth: '1440px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div className="forge-header-grid">
          <div>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.62rem',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#c04010',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}>
              <span style={{ display: 'block', width: '30px', height: '1px', background: '#c04010' }} />
              The Forging Process
            </div>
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
              }}
            >
              BORN<br />
              FROM FIRE<br />
              <span style={{ color: '#6f7378', fontWeight: 300 }}>AND PRESSURE</span>
            </h2>
          </div>
          <div>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: 'clamp(1rem, 1.4vw, 1.2rem)',
              color: '#6f7378',
              lineHeight: 1.8,
            }}>
              The blade exists in fire before it exists in form. Every stage is irreversible — there is no undo in steel. Only clarity of intent before the heat.
            </p>
          </div>
        </div>

        {/* Stages grid */}
        <div className="forge-stages-grid">
          {STAGES.map((stage, i) => (
            <StageCard
              key={stage.num}
              stage={stage}
              index={i}
              isActive={activeStage === i}
              onClick={() => setActiveStage(i)}
            />
          ))}
        </div>

        {/* Active stage full detail */}
        <div className="forge-active-detail" style={{
          marginTop: '4rem',
          padding: 'clamp(1.5rem, 4vw, 3rem) 0',
          borderTop: '1px solid rgba(111,115,120,0.1)',
        }}>
          <div style={{ flex: 2 }}>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 'clamp(1.5rem, 3vw, 3rem)',
              fontWeight: 400,
              letterSpacing: '0.08em',
              color: STAGES[activeStage].color,
              marginBottom: '1rem',
            }}>
              {STAGES[activeStage].name}
            </div>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 'clamp(1rem, 1.5vw, 1.3rem)',
              fontWeight: 300,
              color: '#9a9fa5',
              lineHeight: 1.8,
              maxWidth: '600px',
            }}>
              {STAGES[activeStage].desc}
            </p>
          </div>
          <div className="forge-active-detail-right" style={{
            flex: 1,
            textAlign: 'right',
          }}>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '4rem',
              color: 'rgba(111,115,120,0.06)',
              lineHeight: 1,
              marginBottom: '0.5rem',
            }}>
              {STAGES[activeStage].jp}
            </div>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.6rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#6f7378',
            }}>
              Stage {activeStage + 1} of {STAGES.length}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      `}</style>
    </section>
  )
}
