import { useEffect, useRef, useState, Component } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ConfiguratorViewer from '../three/ConfiguratorViewer'

gsap.registerPlugin(ScrollTrigger)

/* Prevents a 3-D crash from blanking the whole page */
class ViewerErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { err: null } }
  static getDerivedStateFromError(e) { return { err: e } }
  render() {
    if (this.state.err) return (
      <div style={{
        width: '100%', height: '100%', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: '#6f7378', fontFamily: "'Outfit', sans-serif",
        fontSize: '0.6rem', letterSpacing: '0.2em',
      }}>
        VIEWER UNAVAILABLE
      </div>
    )
    return this.props.children
  }
}

const OPTIONS = {
  guard: {
    label: 'Katana Series',
    jp: '刀シリーズ',
    choices: [
      { id: 'marugata',  label: 'Ryūjin',   jp: '龍神', price: 0 },
      { id: 'kikkogata', label: 'Arashi',   jp: '嵐',   price: 300 },
      { id: 'engraved',  label: 'Muramasa', jp: '村正', price: 800 },
    ],
  },
  blade: {
    label: 'Blade Finish',
    jp: '刃仕上げ',
    choices: [
      { id: 'mirror',   label: 'Mirror',   jp: '鏡面',   price: 0 },
      { id: 'brushed',  label: 'Brushed',  jp: '刷毛目', price: -200 },
      { id: 'satin',    label: 'Satin',    jp: '艶消し', price: -100 },
      { id: 'kurouchi', label: 'Kurouchi', jp: '黒打ち', price: 200 },
    ],
  },
  wrap: {
    label: 'Handle Wrap',
    jp: '柄巻き',
    choices: [
      { id: 'black',   label: 'Black Silk',    jp: '黒絹', price: 0 },
      { id: 'crimson', label: 'Crimson Silk',  jp: '紅絹', price: 150 },
      { id: 'navy',    label: 'Navy Silk',     jp: '紺絹', price: 150 },
      { id: 'white',   label: 'Natural White', jp: '白絹', price: 200 },
    ],
  },
  saya: {
    label: 'Saya Finish',
    jp: '鞘',
    choices: [
      { id: 'black-lacquer', label: 'Black Lacquer', jp: '黒漆', price: 0 },
      { id: 'red-lacquer',   label: 'Red Lacquer',   jp: '赤漆', price: 400 },
      { id: 'raw-wood',      label: 'Raw Honoki',    jp: '生朴', price: -300 },
      { id: 'carbon',        label: 'Carbon Pattern',jp: '炭素', price: 600 },
    ],
  },
  engraving: {
    label: 'Engraving',
    jp: '刻印',
    choices: [
      { id: 'none',   label: 'None',               jp: 'なし', price: 0 },
      { id: 'dragon', label: 'Dragon',              jp: '龍',   price: 500 },
      { id: 'waves',  label: 'Wave Pattern',        jp: '波紋', price: 500 },
      { id: 'custom', label: 'Custom Calligraphy',  jp: '書道', price: 900 },
    ],
  },
  stand: {
    label: 'Display Stand',
    jp: '台',
    choices: [
      { id: 'none',      label: 'None',          jp: 'なし', price: 0 },
      { id: 'black-oak', label: 'Black Oak',     jp: '黒樫', price: 400 },
      { id: 'steel',     label: 'Brushed Steel', jp: '鋼',   price: 600 },
    ],
  },
}

const BASE_PRICE = 4800

function OptionGroup({ id, config, onSelect }) {
  const group = OPTIONS[id]
  return (
    <div style={{ marginBottom: '2rem' }}>
      <div style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: '1rem',
        marginBottom: '0.8rem',
      }}>
        <span style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.62rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#9a9fa5',
        }}>{group.label}</span>
        <span style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '0.75rem',
          color: '#6f7378',
        }}>{group.jp}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {group.choices.map(choice => (
          <button
            key={choice.id}
            onClick={() => onSelect(id, choice)}
            style={{
              padding: '0.5rem 1.1rem',
              background: config[id]?.id === choice.id ? 'rgba(242,238,232,0.04)' : 'transparent',
              border: `1px solid ${config[id]?.id === choice.id ? 'rgba(242,238,232,0.5)' : 'rgba(111,115,120,0.2)'}`,
              color: config[id]?.id === choice.id ? '#f2eee8' : '#6f7378',
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.6rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              cursor: 'none',
              transition: 'all 0.3s ease',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '0.4rem',
            }}
            onMouseEnter={e => {
              if (config[id]?.id !== choice.id) {
                e.currentTarget.style.borderColor = 'rgba(242,238,232,0.3)'
                e.currentTarget.style.color = '#c8c4be'
              }
            }}
            onMouseLeave={e => {
              if (config[id]?.id !== choice.id) {
                e.currentTarget.style.borderColor = 'rgba(111,115,120,0.2)'
                e.currentTarget.style.color = '#6f7378'
              }
            }}
          >
            {choice.label}
            {choice.jp && (
              <span style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '0.85rem',
                letterSpacing: '0.03em',
                textTransform: 'none',
                opacity: 0.6,
              }}>— {choice.jp}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ConfiguratorSection() {
  const sectionRef = useRef()
  const titleRef   = useRef()

  const [config, setConfig] = useState({
    blade:     OPTIONS.blade.choices[0],
    guard:     OPTIONS.guard.choices[0],
    wrap:      OPTIONS.wrap.choices[0],
    saya:      OPTIONS.saya.choices[0],
    engraving: OPTIONS.engraving.choices[0],
    stand:     OPTIONS.stand.choices[0],
  })

  const totalPrice = BASE_PRICE + Object.values(config).reduce((sum, c) => sum + (c?.price || 0), 0)

  const handleSelect = (groupId, choice) => {
    setConfig(prev => ({ ...prev, [groupId]: choice }))
  }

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
      id="configurator"
      ref={sectionRef}
      style={{
        background: '#060608',
        padding: 'clamp(5rem, 12vw, 12rem) 5vw',
        position: 'relative',
      }}
    >
      <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 'clamp(3rem, 7vw, 6rem)', textAlign: 'center' }}>
          <div style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: '0.62rem',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: '#8d7748',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
          }}>
            <span style={{ display: 'block', width: '30px', height: '1px', background: '#8d7748' }} />
            Configure Your Blade
            <span style={{ display: 'block', width: '30px', height: '1px', background: '#8d7748' }} />
          </div>

          <h2
            ref={titleRef}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 'clamp(2rem, 4vw, 4.5rem)',
              fontWeight: 500,
              letterSpacing: '0.08em',
              color: '#f2eee8',
              opacity: 0,
              marginBottom: '1.5rem',
            }}
          >
            BUILD YOUR RYUJIN
          </h2>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '1.1rem',
            color: '#6f7378',
            maxWidth: '480px',
            margin: '0 auto',
            lineHeight: 1.7,
          }}>
            Every choice is permanent. Choose with the same intent the blade will carry.
          </p>
        </div>

        {/* Main configurator layout */}
        <div className="configurator-layout">
          {/* 3D Preview — left */}
          <div className="configurator-preview">
            {/* Live 3D configurator viewer */}
            <ViewerErrorBoundary>
              <ConfiguratorViewer config={config} />
            </ViewerErrorBoundary>

            {/* corner brackets */}
            {[
              { top: 14, left: 14 }, { top: 14, right: 14 },
              { bottom: 14, left: 14 }, { bottom: 14, right: 14 },
            ].map((pos, i) => (
              <div key={i} style={{
                position: 'absolute', ...pos, width: 22, height: 22, pointerEvents: 'none',
                borderTop:    pos.top    != null ? '1px solid rgba(141,119,72,0.35)' : 'none',
                borderBottom: pos.bottom != null ? '1px solid rgba(141,119,72,0.35)' : 'none',
                borderLeft:   pos.left   != null ? '1px solid rgba(141,119,72,0.35)' : 'none',
                borderRight:  pos.right  != null ? '1px solid rgba(141,119,72,0.35)' : 'none',
              }} />
            ))}

            {/* Preview label */}
            <div style={{
              position: 'absolute',
              bottom: '1.2rem',
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.55rem',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: '#6f7378',
              pointerEvents: 'none',
            }}>
              Live Preview
            </div>
          </div>

          {/* Options panel — right */}
          <div>
            {Object.keys(OPTIONS).map(groupId => (
              <OptionGroup
                key={groupId}
                id={groupId}
                config={config}
                onSelect={handleSelect}
              />
            ))}

            {/* Price display */}
            <div style={{
              marginTop: '3rem',
              padding: '2rem',
              border: '1px solid rgba(141,119,72,0.2)',
              background: 'rgba(141,119,72,0.02)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
                <span style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: '0.62rem',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#6f7378',
                }}>Estimated Total</span>
                <span style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 'clamp(1.5rem, 2.5vw, 2.5rem)',
                  fontWeight: 400,
                  letterSpacing: '0.06em',
                  color: '#f2eee8',
                  transition: 'all 0.4s ease',
                }}>
                  ${totalPrice.toLocaleString()}
                </span>
              </div>
              <p style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                fontSize: '0.8rem',
                color: '#6f7378',
                marginBottom: '1.5rem',
              }}>
                USD — excludes taxes and shipping. 12–18 month lead time.
              </p>
              <button style={{
                width: '100%',
                padding: '1.1rem',
                background: 'transparent',
                border: '1px solid rgba(242,238,232,0.3)',
                color: '#f2eee8',
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.68rem',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                cursor: 'none',
                transition: 'all 0.4s ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(242,238,232,0.04)'; e.currentTarget.style.borderColor = 'rgba(242,238,232,0.6)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(242,238,232,0.3)' }}
              >
                Reserve Your Configuration
              </button>
            </div>

            <p style={{
              marginTop: '1.2rem',
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: '0.82rem',
              color: '#6f7378',
              textAlign: 'center',
            }}>
              A 30% deposit confirms your commission.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
