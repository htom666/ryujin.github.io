/**
 * CraftsmanshipSection  —  "ANATOMY OF THE BLADE"
 * Left panel : KatanaViewer (Three.js, GLB, scroll-driven disassembly)
 * Right panel: interactive parts list (hover + click → 3D highlight)
 */
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import KatanaViewer from '../three/KatanaViewer'

gsap.registerPlugin(ScrollTrigger)

/* ─── Part definitions ──────────────────────────────────────────────────────── */
const PARTS_INFO = [
  {
    id: 'ha',
    jp: '刃',
    name: 'Ha — Cutting Edge',
    material: 'Tamahagane, 1095 high-carbon steel',
    technique: 'Differential clay hardening (tsuchioki)',
    detail:
      'The edge achieves 60+ HRC hardness through selective clay application before quench. The hamon — visible boundary between hard and soft zones — is unique to every blade.',
    scrollStart: 0.10,
    scrollEnd:   0.28,
  },
  {
    id: 'tsuba',
    jp: '鍔',
    name: 'Tsuba — Guard',
    material: 'Iron alloy, hand-antiqued',
    technique: 'Hand-engraved, acid patinated',
    detail:
      'Dragon scale motifs engraved at 0.3 mm depth. Each tsuba takes 40+ hours of work. The patina is built over three weeks using alternating oil and acid treatments.',
    scrollStart: 0.28,
    scrollEnd:   0.48,
  },
  {
    id: 'tsuka',
    jp: '柄',
    name: 'Tsuka — Handle',
    material: 'Rayskin (same), black silk ito',
    technique: 'Hishi-maki diagonal wrap',
    detail:
      '24 layers of diamond-pattern silk binding over samegawa rayskin. The wrap creates a textured grip that improves under pressure — engineered for function, perfected as art.',
    scrollStart: 0.48,
    scrollEnd:   0.66,
  },
  {
    id: 'kissaki',
    jp: '切先',
    name: 'Kissaki — Point',
    material: 'Integral — same steel',
    technique: 'Hand-polished yokote line',
    detail:
      'The tip geometry defines the character of the blade. Hand-polished over 8 hours using progressively finer stones, ending at 30,000 grit for mirror clarity.',
    scrollStart: 0.66,
    scrollEnd:   0.82,
  },
  {
    id: 'saya',
    jp: '鞘',
    name: 'Saya — Scabbard',
    material: 'Honoki wood, urushi lacquer',
    technique: '12-layer lacquer application',
    detail:
      'Built from honoki magnolia for its anti-corrosion properties. Twelve layers of urushi lacquer applied by hand, each cured for 72 hours in controlled humidity.',
    scrollStart: 0.82,
    scrollEnd:   1.00,
  },
]

function partAtProgress(p) {
  return PARTS_INFO.find(part => p >= part.scrollStart && p < part.scrollEnd) ?? null
}

/* ─── Component ─────────────────────────────────────────────────────────────── */
export default function CraftsmanshipSection() {
  const sectionRef  = useRef()
  const stickyRef   = useRef()
  const viewerRef   = useRef()   // imperative handle to KatanaViewer
  const progFill    = useRef()
  const progLabel   = useRef()

  // UI state (for highlighting the right panel row)
  const [scrollPct,   setScrollPct]   = useState(0)
  const [clickedPart, setClickedPart] = useState(null)
  const [hoveredPart, setHoveredPart] = useState(null)
  const [autoPart,    setAutoPart]    = useState(null)

  const viewerPart = hoveredPart ?? clickedPart ?? autoPart

  /* ── ScrollTrigger ─────────────────────────────────────────────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end:   'bottom bottom',
        pin:   stickyRef.current,
        scrub: 0.5,
        onUpdate(self) {
          const p    = self.progress
          const part = partAtProgress(p)?.id ?? null

          // Drive progress bar directly (no re-render)
          if (progFill.current)  progFill.current.style.width  = `${p * 100}%`
          if (progLabel.current) progLabel.current.textContent = `${Math.round(p * 100)}%`

          // Drive 3D viewer directly — bypasses React state entirely
          viewerRef.current?.setActivePart(part)

          // Update React state only for UI panel highlighting
          setScrollPct(p)
          setAutoPart(prev => prev !== part ? part : prev)
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  /* ── hover/click override ───────────────────────────────────────────────── */
  const handleHover = (id) => {
    setHoveredPart(id)
    viewerRef.current?.setActivePart(id ?? clickedPart ?? autoPart)
  }

  const handleClick = (id) => {
    const next = clickedPart === id ? null : id
    setClickedPart(next)
    viewerRef.current?.setActivePart(hoveredPart ?? next ?? autoPart)
  }

  /* ── render ─────────────────────────────────────────────────────────────── */
  return (
    <section
      id="craft"
      ref={sectionRef}
      style={{
        background: '#060608',
        minHeight: '500vh',
        position: 'relative',
      }}
    >
      {/* ── sticky viewport ─────────────────────────────────────────────── */}
      <div
        ref={stickyRef}
        className="craft-sticky-layout"
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {/* ── LEFT: 3D viewer ─────────────────────────────────────────── */}
        <div className="craft-viewer-panel" style={{
          flex: '0 0 62%',
          position: 'relative',
          overflow: 'hidden',
          background: 'transparent',
        }}>
          {/* KatanaViewer fills this container exactly */}
          <KatanaViewer ref={viewerRef} />

          {/* gold corner brackets */}
          {[
            { top: 18, left: 18 },
            { top: 18, right: 18 },
            { bottom: 18, left: 18 },
            { bottom: 18, right: 18 },
          ].map((pos, i) => (
            <div key={i} style={{
              position: 'absolute',
              ...pos,
              width: 26, height: 26,
              borderTop:    pos.top    != null ? '1px solid rgba(141,119,72,0.4)' : 'none',
              borderBottom: pos.bottom != null ? '1px solid rgba(141,119,72,0.4)' : 'none',
              borderLeft:   pos.left   != null ? '1px solid rgba(141,119,72,0.4)' : 'none',
              borderRight:  pos.right  != null ? '1px solid rgba(141,119,72,0.4)' : 'none',
              pointerEvents: 'none',
            }} />
          ))}

          {/* part kanji watermark */}
          <div style={{
            position: 'absolute',
            top: 24, left: 28,
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '4rem',
            lineHeight: 1,
            color: 'rgba(242,238,232,0.055)',
            letterSpacing: '-0.02em',
            userSelect: 'none',
            pointerEvents: 'none',
            transition: 'opacity 0.5s ease',
            opacity: viewerPart ? 1 : 0,
          }}>
            {PARTS_INFO.find(p => p.id === viewerPart)?.jp ?? ''}
          </div>

          {/* scroll hint — fades out after first 4% */}
          <div style={{
            position: 'absolute',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            opacity: scrollPct < 0.04 ? 0.5 : 0,
            transition: 'opacity 0.8s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 7,
            pointerEvents: 'none',
          }}>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.55rem',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#6f7378',
            }}>
              Scroll to explore parts
            </div>
            <div style={{
              width: 1, height: 30,
              background: 'linear-gradient(#6f7378, transparent)',
              animation: 'scrollPulse 1.8s ease-in-out infinite',
            }} />
          </div>

          {/* part progress dots (right edge of video panel) */}
          <div style={{
            position: 'absolute',
            bottom: 24, right: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
            alignItems: 'center',
          }}>
            {PARTS_INFO.map(part => {
              const active = viewerPart === part.id
              const passed = scrollPct  > part.scrollEnd
              return (
                <div
                  key={part.id}
                  onClick={() => handleClick(part.id)}
                  style={{
                    width:        active ? 6 : 4,
                    height:       active ? 6 : 4,
                    borderRadius: '50%',
                    background: active
                      ? '#8d7748'
                      : passed
                        ? 'rgba(141,119,72,0.3)'
                        : 'rgba(111,115,120,0.2)',
                    transition: 'all 0.4s ease',
                    cursor: 'none',
                    outline:       active ? '1px solid rgba(141,119,72,0.5)' : 'none',
                    outlineOffset: 2,
                  }}
                />
              )
            })}
          </div>
        </div>

        {/* ── RIGHT: info panel ─────────────────────────────────────────── */}
        <div className="craft-info-panel" style={{
          flex: '0 0 38%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 4vw 0 2.5vw',
          borderLeft: '1px solid rgba(111,115,120,0.07)',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}>
          {/* section header */}
          <div style={{ marginBottom: '2.2rem' }}>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.62rem',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#7a1111',
              marginBottom: '1.1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}>
              <span style={{ display: 'block', width: 30, height: 1, background: '#7a1111' }} />
              Craftsmanship
            </div>
            <h2 style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 'clamp(1.4rem, 2.2vw, 2.8rem)',
              fontWeight: 500,
              letterSpacing: '0.06em',
              lineHeight: 1.1,
              color: '#f2eee8',
              marginBottom: '0.7rem',
            }}>
              ANATOMY<br />OF THE BLADE
            </h2>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: '0.95rem',
              color: '#6f7378',
              lineHeight: 1.7,
            }}>
              Hover to isolate. Click to inspect.
            </p>
          </div>

          {/* parts list */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {PARTS_INFO.map((part) => {
              const isClicked  = clickedPart  === part.id
              const isHovered  = hoveredPart  === part.id
              const isAuto     = autoPart     === part.id
              const isActive   = viewerPart   === part.id
              const isPassed   = scrollPct    > part.scrollEnd

              return (
                <div
                  key={part.id}
                  onClick={() => handleClick(part.id)}
                  onMouseEnter={() => handleHover(part.id)}
                  onMouseLeave={() => handleHover(null)}
                  style={{
                    padding: '1.15rem 0',
                    borderBottom: '1px solid rgba(111,115,120,0.08)',
                    cursor: 'none',
                    position: 'relative',
                  }}
                >
                  {/* left accent bar */}
                  <div style={{
                    position: 'absolute',
                    left: -2,
                    top: 0,
                    bottom: 0,
                    width: 1.5,
                    background: isActive
                      ? 'linear-gradient(180deg, #7a1111, #8d7748)'
                      : isPassed
                        ? 'rgba(141,119,72,0.18)'
                        : 'transparent',
                    transition: 'background 0.4s ease',
                  }} />

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
                    {/* kanji */}
                    <span style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      fontSize: '1.5rem',
                      color: isActive
                        ? 'rgba(122,17,17,0.75)'
                        : isPassed
                          ? 'rgba(141,119,72,0.22)'
                          : 'rgba(111,115,120,0.14)',
                      transition: 'color 0.4s ease',
                      minWidth: '2rem',
                      textAlign: 'center',
                    }}>
                      {part.jp}
                    </span>

                    {/* name + material */}
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '0.67rem',
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        color: isActive ? '#f2eee8' : isPassed ? '#4a4f54' : '#6f7378',
                        marginBottom: '0.18rem',
                        transition: 'color 0.4s ease',
                      }}>
                        {part.name}
                      </div>
                      <div style={{
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '0.58rem',
                        letterSpacing: '0.1em',
                        color: isActive ? '#3e3e3e' : '#282828',
                        textTransform: 'uppercase',
                        transition: 'color 0.4s ease',
                      }}>
                        {part.material}
                      </div>
                    </div>

                    {/* passed indicator */}
                    <div style={{
                      fontSize: '0.58rem',
                      color: isPassed ? '#8d7748' : 'rgba(111,115,120,0.18)',
                      transition: 'color 0.5s ease',
                      fontFamily: "'Outfit', sans-serif",
                    }}>
                      {isPassed ? '✓' : '—'}
                    </div>
                  </div>

                  {/* expandable detail — open when clicked */}
                  <div style={{
                    paddingLeft: '3.1rem',
                    maxHeight: isClicked ? '200px' : 0,
                    overflow: 'hidden',
                    transition: 'max-height 0.5s cubic-bezier(0.4,0,0.2,1)',
                  }}>
                    <div style={{ paddingTop: '0.75rem' }}>
                      <p style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: '0.92rem',
                        color: '#9a9fa5',
                        lineHeight: 1.8,
                        marginBottom: '0.55rem',
                      }}>
                        {part.detail}
                      </p>
                      <div style={{
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '0.58rem',
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        color: '#8d7748',
                      }}>
                        {part.technique}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* ── progress bar ────────────────────────────────────────────── */}
          <div style={{ marginTop: '1.8rem', paddingTop: '1.1rem', borderTop: '1px solid rgba(111,115,120,0.08)' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.45rem',
            }}>
              <div style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.54rem',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#5a5e63',
              }}>
                Progress
              </div>
              <div
                ref={progLabel}
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: '0.54rem',
                  letterSpacing: '0.14em',
                  color: '#5a5e63',
                }}
              >
                0%
              </div>
            </div>

            {/* track */}
            <div style={{
              height: 1,
              background: 'rgba(111,115,120,0.1)',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div
                ref={progFill}
                style={{
                  position: 'absolute',
                  left: 0, top: 0,
                  height: '100%',
                  width: '0%',
                  background: 'linear-gradient(90deg, #7a1111, #8d7748)',
                }}
              />
            </div>

            {/* part kanji ticks below track */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '0.4rem',
            }}>
              {PARTS_INFO.map(part => (
                <span
                  key={part.id}
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '0.78rem',
                    color: viewerPart === part.id
                      ? '#8d7748'
                      : 'rgba(111,115,120,0.2)',
                    transition: 'color 0.4s ease',
                  }}
                >
                  {part.jp}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scrollPulse {
          0%   { opacity: 0; transform: scaleY(0.5); }
          50%  { opacity: 1; transform: scaleY(1); }
          100% { opacity: 0; transform: scaleY(0.5); }
        }
      `}</style>
    </section>
  )
}
