import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Suspense, useRef as useRefR } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import KatanaModel from '../three/KatanaModel'
import Particles from '../three/Particles'

gsap.registerPlugin(ScrollTrigger)

// Reads mouse ref and smoothly applies it as rotation to the sword group
function MouseSword({ mouseRef }) {
  const groupRef = useRefR()
  const current  = useRefR({ x: 0, y: 0 })

  useFrame(() => {
    if (!groupRef.current) return
    const target = mouseRef.current
    // Smooth lerp toward target mouse rotation
    current.current.x += (target.y * 0.3  - current.current.x) * 0.06
    current.current.y += (target.x * 0.4  - current.current.y) * 0.06
    groupRef.current.rotation.x = 0.04 + current.current.x
    groupRef.current.rotation.y = 0.08 + current.current.y
    groupRef.current.rotation.z = -0.18
  })

  return (
    <group ref={groupRef}>
      <Float speed={0.5} rotationIntensity={0.06} floatIntensity={0.1} floatingRange={[-0.03, 0.03]}>
        <KatanaModel
          animate={false}
          idleFloat={true}
          position={[1.8, 0, 0]}
          scale={1.5}
        />
      </Float>
    </group>
  )
}

function FinalScene({ mouseRef }) {
  return (
    <>
      <color attach="background" args={['#040408']} />
      <fog attach="fog" args={['#040408', 6, 18]} />
      <ambientLight intensity={0.03} color="#0a0a14" />
      <directionalLight position={[-4, 3, 2]} intensity={4} color="#dde4f2" />
      <directionalLight position={[3, 0, -3]} intensity={2} color="#7080a0" />
      <pointLight position={[0, -1, 2]} intensity={0.8} color="#7a1111" distance={5} decay={2} />

      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.35} />
        <MouseSword mouseRef={mouseRef} />
        <Particles count={160} spread={6} color="#8d7748" size={0.009} speed={0.1} />
        <Particles count={60}  spread={3} color="#7a1111" size={0.007} speed={0.07} />
      </Suspense>

      <EffectComposer multisampling={0}>
        <Bloom intensity={1.0} luminanceThreshold={0.65} luminanceSmoothing={0.85} />
        <Vignette offset={0.3} darkness={0.85} blendFunction={BlendFunction.NORMAL} />
      </EffectComposer>
    </>
  )
}

export default function FinalCTASection() {
  const sectionRef  = useRef()
  const contentRef  = useRef()
  const titleRef    = useRef()
  const taglineRef  = useRef()
  const ctaRef      = useRef()
  const mouseRef    = useRef({ x: 0, y: 0 })
  const [canvasReady, setCanvasReady] = useState(false)

  // Lazy-mount: only create the WebGL context when section enters viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setCanvasReady(true) },
      { rootMargin: '200px' }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Normalize to -1 → +1 range from center of screen
      mouseRef.current.x = (e.clientX / window.innerWidth  - 0.5) * 2
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 60%',
          once: true,
        },
      })

      tl.fromTo(titleRef.current,
        { opacity: 0, y: 60, letterSpacing: '0.25em' },
        { opacity: 1, y: 0, letterSpacing: '0.08em', duration: 1.4, ease: 'power3.out' }
      )
      tl.fromTo(taglineRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power2.out' },
        '-=0.6'
      )
      tl.fromTo(ctaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' },
        '-=0.5'
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="cta"
      ref={sectionRef}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100dvh',
        overflow: 'hidden',
        background: '#060608',
        display: 'flex',
        alignItems: 'flex-end',
        paddingBottom: '10vh',
      }}
    >
      {/* 3D canvas — only mounted once the section scrolls into view */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {canvasReady && (
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0.8, 0.2, 3.2], fov: 62 }}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          >
            <FinalScene mouseRef={mouseRef} />
          </Canvas>
        )}
      </div>

      {/* Top fade — blends seamlessly from previous section */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: '140px',
        background: 'linear-gradient(to bottom, #060608, transparent)',
        zIndex: 2,
        pointerEvents: 'none',
      }} />

      {/* Vignette overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(4,4,8,0.75) 100%)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to bottom, rgba(4,4,8,0.4) 0%, transparent 30%, transparent 60%, rgba(4,4,8,0.97) 100%)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      {/* Content — asymmetric editorial split, bottom-anchored */}
      <div
        ref={contentRef}
        className="finalcta-content-grid"
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          pointerEvents: 'none',
        }}
      >
        {/* Left column — headline + tagline + CTA */}
        <div>
          <h2
            ref={titleRef}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 'clamp(3rem, 7vw, 8.5rem)',
              fontWeight: 600,
              letterSpacing: '0.08em',
              lineHeight: 0.9,
              color: '#f2eee8',
              opacity: 0,
              marginBottom: '2.5rem',
              maxWidth: '780px',
            }}
          >
            NOT EVERY<br />
            <span style={{ color: '#6f7378', fontWeight: 300 }}>BLADE</span>{' '}
            BELONGS<br />
            TO EVERY HAND
          </h2>

          <p
            ref={taglineRef}
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: 'clamp(1rem, 1.6vw, 1.4rem)',
              color: '#6f7378',
              letterSpacing: '0.04em',
              lineHeight: 1.65,
              maxWidth: '400px',
              opacity: 0,
              marginBottom: '3rem',
            }}
          >
            Forged for those who choose with intent.<br />
            Twelve pieces remain in the current series.
          </p>

          <div
            ref={ctaRef}
            style={{
              display: 'flex',
              gap: '1.2rem',
              opacity: 0,
              pointerEvents: 'auto',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <button
              onClick={() => document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                padding: '1rem 2.8rem',
                background: 'transparent',
                border: '1px solid rgba(242,238,232,0.45)',
                color: '#f2eee8',
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.68rem',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                cursor: 'none',
                transition: 'all 0.4s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(242,238,232,0.07)'
                e.currentTarget.style.borderColor = '#f2eee8'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.borderColor = 'rgba(242,238,232,0.45)'
              }}
            >
              View Collection
            </button>

            <button
              onClick={() => document.querySelector('#configurator')?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                padding: '1rem 2rem',
                background: 'transparent',
                border: 'none',
                color: '#6f7378',
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.68rem',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                cursor: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.8rem',
                transition: 'color 0.3s ease',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#f2eee8'}
              onMouseLeave={e => e.currentTarget.style.color = '#6f7378'}
            >
              <span style={{ width: '24px', height: '1px', background: 'currentColor', display: 'inline-block' }} />
              Commission a Piece
            </button>
          </div>
        </div>

        {/* Right column — vertical metadata strip */}
        <div className="finalcta-meta-strip" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2rem',
          paddingLeft: '5vw',
          borderLeft: '1px solid rgba(111,115,120,0.1)',
          pointerEvents: 'none',
        }}>
          {[
            { label: 'Series', value: '2025' },
            { label: 'Pieces', value: '12' },
            { label: 'Lead Time', value: '6–18mo' },
          ].map(({ label, value }) => (
            <div key={label} style={{ textAlign: 'right' }}>
              <div style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.55rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#6f7378',
                marginBottom: '0.3rem',
              }}>{label}</div>
              <div style={{
                fontFamily: "'Cinzel', serif",
                fontSize: '1rem',
                letterSpacing: '0.08em',
                color: '#6f7378',
              }}>{value}</div>
            </div>
          ))}

          {/* Brand kanji signature */}
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '2rem',
            letterSpacing: '0.1em',
            color: 'rgba(111,115,120,0.15)',
            textAlign: 'right',
            marginTop: '1rem',
          }}>
            龍神
          </div>
        </div>
      </div>
    </section>
  )
}
