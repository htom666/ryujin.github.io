import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const NAV_LINKS = [
  { label: 'Collection', href: '#collection' },
  { label: 'Craft',      href: '#craft' },
  { label: 'Legacy',     href: '#legacy' },
  { label: 'Configure',  href: '#configurator' },
]

const MENU_LINKS = [
  { label: 'Collection',     href: '#collection',   number: '01' },
  { label: 'Craftsmanship',  href: '#craft',        number: '02' },
  { label: 'The Forge',      href: '#forge',        number: '03' },
  { label: 'Legacy',         href: '#legacy',       number: '04' },
  { label: 'Configure',      href: '#configurator', number: '05' },
  { label: 'Reserve',        href: '#cta',          number: '06' },
]

export default function Navigation() {
  const [scrolled, setScrolled]   = useState(false)
  const [menuOpen, setMenuOpen]   = useState(false)
  const navRef = useRef()

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 'top -80px',
      onEnter:       () => setScrolled(true),
      onLeaveBack:   () => setScrolled(false),
    })
    return () => trigger.kill()
  }, [])

  // Lock scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  const handleLink = (href) => {
    setMenuOpen(false)
    setTimeout(() => {
      const el = document.querySelector(href)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }, 600)
  }

  return (
    <>
      <nav
        ref={navRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: '1.6rem 4vw',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'background 0.5s ease, backdrop-filter 0.5s ease, border-bottom 0.5s ease',
          background: scrolled ? 'rgba(6,6,8,0.88)' : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(111,115,120,0.12)' : '1px solid transparent',
        }}
      >
        {/* Logo */}
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: '1.15rem',
            fontWeight: 600,
            letterSpacing: '0.25em',
            color: '#f2eee8',
            textDecoration: 'none',
          }}
        >
          RYUJIN
        </a>

        {/* Desktop Links */}
        <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
          {NAV_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => { e.preventDefault(); handleLink(link.href) }}
              style={{
                display: 'none',
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.68rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#9a9fa5',
                transition: 'color 0.3s ease',
              }}
              onMouseEnter={e => e.target.style.color = '#f2eee8'}
              onMouseLeave={e => e.target.style.color = '#9a9fa5'}
              className="nav-desktop-link"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <a
            href="#cta"
            onClick={(e) => { e.preventDefault(); handleLink('#cta') }}
            className="nav-reserve-btn"
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.65rem',
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#f2eee8',
              padding: '0.6rem 1.4rem',
              border: '1px solid rgba(242,238,232,0.25)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              e.target.style.background = 'rgba(242,238,232,0.06)'
              e.target.style.borderColor = 'rgba(242,238,232,0.5)'
            }}
            onMouseLeave={e => {
              e.target.style.background = 'transparent'
              e.target.style.borderColor = 'rgba(242,238,232,0.25)'
            }}
          >
            Reserve
          </a>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '4px', background: 'none', border: 'none' }}
            aria-label="Toggle menu"
          >
            {[0, 1, 2].map(i => (
              <span
                key={i}
                style={{
                  display: 'block',
                  width: i === 1 ? '20px' : '28px',
                  height: '1px',
                  background: '#f2eee8',
                  transition: 'all 0.3s ease',
                  transformOrigin: 'center',
                  transform: menuOpen
                    ? i === 0 ? 'translateY(6px) rotate(45deg)'
                    : i === 2 ? 'translateY(-6px) rotate(-45deg)'
                    : 'scaleX(0)'
                    : 'none',
                  opacity: menuOpen && i === 1 ? 0 : 1,
                }}
              />
            ))}
          </button>
        </div>
      </nav>

      {/* Full-screen menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 99,
              background: 'rgba(6,6,8,0.97)',
              backdropFilter: 'blur(40px)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 8vw',
            }}
          >
            {/* Menu links */}
            <div style={{ flex: 1 }}>
              {MENU_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    borderBottom: '1px solid rgba(111,115,120,0.1)',
                    padding: '1.2rem 0',
                  }}
                >
                  <a
                    href={link.href}
                    onClick={(e) => { e.preventDefault(); handleLink(link.href) }}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '2rem',
                      textDecoration: 'none',
                      color: '#f2eee8',
                      transition: 'color 0.3s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#8d7748'}
                    onMouseLeave={e => e.currentTarget.style.color = '#f2eee8'}
                  >
                    <span style={{
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: '0.6rem',
                      letterSpacing: '0.2em',
                      color: '#6f7378',
                    }}>{link.number}</span>
                    <span style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: 'clamp(1.5rem, 4vw, 3rem)',
                      fontWeight: 400,
                      letterSpacing: '0.08em',
                    }}>{link.label}</span>
                  </a>
                </motion.div>
              ))}
            </div>

            {/* Menu right column — brand info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{
                width: '220px',
                display: 'none',
                flexDirection: 'column',
                gap: '2rem',
                paddingLeft: '4rem',
                borderLeft: '1px solid rgba(111,115,120,0.15)',
              }}
            >
              <p style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                fontSize: '0.95rem',
                color: '#6f7378',
                lineHeight: 1.7,
              }}>
                Steel shaped by centuries of intent.
              </p>
              <div>
                {['Instagram', 'Collection', 'Archive'].map(s => (
                  <div key={s} style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '0.65rem',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: '#6f7378',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid rgba(111,115,120,0.1)',
                    transition: 'color 0.3s ease',
                    cursor: 'none',
                  }}
                    onMouseEnter={e => e.target.style.color = '#f2eee8'}
                    onMouseLeave={e => e.target.style.color = '#6f7378'}
                  >{s}</div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 900px) {
          .nav-desktop-link { display: block !important; }
        }
      `}</style>
    </>
  )
}
