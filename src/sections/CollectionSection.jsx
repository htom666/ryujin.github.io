import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'

gsap.registerPlugin(ScrollTrigger)

const PRODUCTS = [
  {
    id: 'kage-01',
    name: 'Kage No. 01',
    concept: 'Shadow Line',
    steel: 'Tamahagane — 1095 high-carbon',
    length: '73.0 cm',
    weight: '980 g',
    craft: 'Differential clay hardening, mirror polish',
    price: '$4,800',
    status: 'Limited — 12 pieces',
    available: true,
    accent: '#6f7378',
    tagline: 'where shadow becomes edge',
    image: '/s1.jpeg',
  },
  {
    id: 'ryujin-eclipse',
    name: 'Ryujin Eclipse',
    concept: "Dragon's Eye",
    steel: 'High-carbon, carbon fiber fittings',
    length: '70.5 cm',
    weight: '930 g',
    craft: 'Water quench, hand-lacquered saya',
    price: '$6,200',
    status: 'Limited — 8 pieces',
    available: true,
    accent: '#7a1111',
    tagline: 'the eye that never closes',
    image: '/s2.jpeg',
  },
  {
    id: 'obsidian-edge',
    name: 'Obsidian Edge',
    concept: 'Void Steel',
    steel: 'Tool steel, titanium nitride coating',
    length: '75.0 cm',
    weight: '1050 g',
    craft: 'PVD black coating, ceramic tsuba',
    price: '$7,500',
    status: 'Bespoke — commission only',
    available: false,
    accent: '#6f7378',
    tagline: 'cut from the absence of light',
    image: '/s3.jpeg',
  },
  {
    id: 'crimson-oath',
    name: 'Crimson Oath',
    concept: 'Blood Bond',
    steel: 'Hand-hammered 1060, differential',
    length: '72.0 cm',
    weight: '960 g',
    craft: 'Crimson silk tsuka, red lacquer saya',
    price: '$5,400',
    status: 'Available',
    available: true,
    accent: '#7a1111',
    tagline: 'an oath kept in steel',
    image: '/s4.jpeg',
  },
  {
    id: 'moonline',
    name: 'Moonline Steel',
    concept: 'Lunar Curve',
    steel: 'Tamahagane — 1080/15N20 billet',
    length: '68.5 cm',
    weight: '890 g',
    craft: 'Mirror polish, ivory ray skin tsuka',
    price: '$8,900',
    status: 'Rare — 4 pieces',
    available: true,
    accent: '#8d7748',
    tagline: 'light curves along the curve of things',
    image: '/s5.jpeg',
  },
]

function ProductCard({ product, index }) {
  const cardRef = useRef()
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    gsap.fromTo(cardRef.current,
      { opacity: 0, y: 60 },
      {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        delay: index * 0.1,
        scrollTrigger: { trigger: cardRef.current, start: 'top 85%', once: true },
      }
    )
  }, [index])

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: 0,
        position: 'relative',
        borderTop: `1px solid ${hovered ? product.accent : 'rgba(111,115,120,0.12)'}`,
        borderBottom: '1px solid rgba(111,115,120,0.06)',
        padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2.5rem)',
        transition: 'border-color 0.4s ease',
        cursor: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Background image — ghosted behind the row */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `url(${product.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 30%',
        opacity: hovered ? 0.13 : 0.05,
        transform: hovered ? 'scale(1.04)' : 'scale(1.0)',
        transition: 'opacity 0.7s ease, transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        pointerEvents: 'none',
      }} />
      {/* Desaturate overlay — no filter on image */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(10,10,14,0.55)',
        mixBlendMode: 'color',
        pointerEvents: 'none',
      }} />
      {/* Gradient mask — only fades the left edge, leaves right clear */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to right, #060608 0%, transparent 22%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Content grid — collapses on mobile */}
      <div className="product-card-grid" style={{ position: 'relative', zIndex: 1 }}>

      {/* Number + status */}
      <div>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 'clamp(2.5rem, 4vw, 4rem)',
          fontWeight: 300,
          color: 'rgba(242,238,232,0.18)',
          lineHeight: 1,
          marginBottom: '1.2rem',
          letterSpacing: '0.02em',
        }}>
          {String(index + 1).padStart(2, '0')}
        </div>
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.58rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#9a9fa5',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          <span style={{
            width: '5px', height: '5px', borderRadius: '50%',
            background: product.available ? '#8d7748' : '#6f7378',
          }} />
          {product.status}
        </div>
      </div>

      {/* Main info */}
      <div>
        <div style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.58rem',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          color: product.accent,
          marginBottom: '0.6rem',
        }}>
          {product.concept}
        </div>

        <motion.h3
          animate={{ x: hovered ? 6 : 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 'clamp(1.2rem, 2vw, 2.2rem)',
            fontWeight: 500,
            letterSpacing: '0.08em',
            marginBottom: '0.8rem',
            color: hovered ? '#ffffff' : '#f2eee8',
            transition: 'color 0.3s ease',
          }}
        >
          {product.name}
        </motion.h3>

        <p style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic',
          fontSize: '1rem',
          marginBottom: '1.5rem',
          transition: 'color 0.3s ease',
          color: hovered ? '#c8ccd0' : '#9a9fa5',
        }}>
          {product.tagline}
        </p>

        <div className="product-spec-grid">
          {[
            ['Steel',  product.steel.split(',')[0]],
            ['Length', product.length],
            ['Weight', product.weight],
          ].map(([label, val]) => (
            <div key={label}>
              <div style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.55rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#6f7378',
                marginBottom: '0.25rem',
              }}>
                {label}
              </div>
              <div style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '0.9rem',
                color: '#c0c4c8',
              }}>
                {val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Price + CTA */}
      <div className="product-card-price" style={{ textAlign: 'right' }}>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 'clamp(1.1rem, 1.8vw, 1.8rem)',
          fontWeight: 400,
          letterSpacing: '0.06em',
          color: '#f2eee8',
          marginBottom: '0.4rem',
        }}>
          {product.price}
        </div>
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic',
          fontSize: '0.75rem',
          color: '#6f7378',
          marginBottom: '2rem',
        }}>
          USD — ex. taxes
        </div>

        <motion.button
          animate={{ scale: hovered ? 1.03 : 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          style={{
            padding: '0.8rem 1.8rem',
            background: 'transparent',
            border: `1px solid ${hovered ? product.accent : 'rgba(242,238,232,0.15)'}`,
            color: hovered ? '#f2eee8' : '#b0b4b8',
            fontFamily: "'Outfit', sans-serif",
            fontSize: '0.62rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            cursor: 'none',
            transition: 'border-color 0.3s ease, color 0.3s ease',
          }}
        >
          {product.available ? 'Reserve' : 'Inquire'}
        </motion.button>
      </div>

      </div>{/* end product-card-grid */}
    </div>
  )
}

export default function CollectionSection() {
  const sectionRef = useRef()
  const titleRef   = useRef()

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
      id="collection"
      ref={sectionRef}
      style={{
        background: '#060608',
        padding: 'clamp(4rem, 10vw, 8rem) 5vw clamp(3rem, 7vw, 6rem)',
      }}
    >
      <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
        {/* Header */}
        <div className="collection-header-grid">
          <div>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.62rem',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#7a1111',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}>
              <span style={{ display: 'block', width: '30px', height: '1px', background: '#7a1111' }} />
              Signature Collection
            </div>

            <h2
              ref={titleRef}
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(2.5rem, 5vw, 5.5rem)',
                fontWeight: 500,
                letterSpacing: '0.06em',
                lineHeight: 1,
                color: '#f2eee8',
                opacity: 0,
              }}
            >
              FIVE<br />
              <span style={{ color: '#6f7378', fontWeight: 300 }}>PIECES.</span><br />
              ONE LINEAGE.
            </h2>
          </div>

          <div>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: 'clamp(1rem, 1.5vw, 1.3rem)',
              color: '#9a9fa5',
              lineHeight: 1.8,
              marginBottom: '2rem',
            }}>
              Each piece is a numbered edition — not a production run. Not made for display alone, though they will hold any room they enter.
            </p>
            <div style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.62rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#9a9fa5',
            }}>
              Handcrafted in Japan — 6–18 month lead time
            </div>
          </div>
        </div>

        {/* Products — stacked rows */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {PRODUCTS.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>

      </div>
    </section>
  )
}
