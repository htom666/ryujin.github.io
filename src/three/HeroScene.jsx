import { useRef, useEffect, useState, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Float } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import gsap from 'gsap'
import KatanaModel from './KatanaModel'
import Particles from './Particles'

/* ─────────────────────────────────────────────────────────────
   Scene lights — choreographed with draw phases
───────────────────────────────────────────────────────────── */
function SceneLights({ drawPhase }) {
  const keyRef  = useRef()
  const rimRef  = useRef()
  const fillRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (rimRef.current) {
      rimRef.current.intensity = drawPhase === 'drawn'
        ? 2.4 + Math.sin(t * 0.55) * 0.2
        : 1.0
    }
    if (keyRef.current) {
      keyRef.current.intensity = drawPhase === 'drawn' ? 4.2 : 1.8
    }
  })

  return (
    <>
      <ambientLight intensity={0.03} color="#08081a" />

      {/* Key — sharp directional from upper left */}
      <directionalLight
        ref={keyRef}
        position={[-4, 5, 2]}
        intensity={1.8}
        color="#e4ecf8"
        castShadow
      />

      {/* Rim — cold blue edge highlight from behind */}
      <directionalLight
        ref={rimRef}
        position={[5, 1, -4]}
        intensity={2.4}
        color="#6080b8"
      />

      {/* Crimson under-fill — forge warmth */}
      <pointLight
        ref={fillRef}
        position={[0, -2, 1.5]}
        intensity={drawPhase === 'drawn' ? 1.4 : 0.2}
        color="#7a1111"
        distance={6}
        decay={2}
      />

      {/* Gold top accent */}
      <pointLight
        position={[-1.5, 3, 0.5]}
        intensity={0.5}
        color="#8d7748"
        distance={6}
        decay={2}
      />
    </>
  )
}

/* ─────────────────────────────────────────────────────────────
   Camera rig — choreographed to the draw sequence
───────────────────────────────────────────────────────────── */
function CameraRig({ drawPhase }) {
  const { camera } = useThree()
  const mouse   = useRef([0, 0])
  const target  = useRef({ x: 0.8, y: -0.1, z: 3.2 })

  useEffect(() => {
    const onMove = (e) => {
      mouse.current = [
        (e.clientX / window.innerWidth  - 0.5) * 2,
        (e.clientY / window.innerHeight - 0.5) * 2,
      ]
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  // Cinematic camera move — synced with draw animation
  useEffect(() => {
    const t = target.current
    const tl = gsap.timeline({ delay: 4.2 })

    // Start close on handle
    gsap.set(t, { x: 0.8, y: -0.1, z: 3.2 })

    // Pull back as model emerges
    tl.to(t, { x: 0.5, y: 0.1, z: 4.4, duration: 2.0, ease: 'power2.inOut' }, 0)

    // Hold during draw, drift sideways to see blade emerge
    tl.to(t, { x: 0.15, y: 0.2, z: 5.0, duration: 2.8, ease: 'power1.inOut' }, '+=0.3')

    // Settle into final idle position
    tl.to(t, { x: 0, y: 0.1, z: 5.4, duration: 1.8, ease: 'power2.out' })

    return () => tl.kill()
  }, [])

  useFrame((_, delta) => {
    const t = target.current
    const mx = drawPhase === 'drawn' ? mouse.current[0] * 0.18 : 0
    const my = drawPhase === 'drawn' ? -mouse.current[1] * 0.1 : 0

    camera.position.x += (t.x + mx - camera.position.x) * 0.045
    camera.position.y += (t.y + my - camera.position.y) * 0.045
    camera.position.z += (t.z     - camera.position.z) * 0.045
    camera.lookAt(0, 0, 0)
  })

  return null
}

/* ─── Reflective floor ─── */
function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.3, 0]}>
      <planeGeometry args={[14, 10]} />
      <meshPhysicalMaterial
        color="#040406"
        metalness={0.6}
        roughness={0.04}
        transparent
        opacity={0.5}
        envMapIntensity={0.6}
      />
    </mesh>
  )
}

/* ─── Atmospheric fog layers ─── */
function AtmosphereLayers() {
  const r1 = useRef()
  const r2 = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (r1.current) r1.current.material.opacity = 0.035 + Math.sin(t * 0.22) * 0.012
    if (r2.current) r2.current.material.opacity = 0.025 + Math.sin(t * 0.15 + 1) * 0.008
  })
  return (
    <>
      <mesh ref={r1} position={[0, 0, -2.5]}>
        <planeGeometry args={[16, 9]} />
        <meshBasicMaterial color="#14142e" transparent opacity={0.035} depthWrite={false} />
      </mesh>
      <mesh ref={r2} position={[0, 0.5, -4]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#08081a" transparent opacity={0.025} depthWrite={false} />
      </mesh>
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════
   HeroScene — full cinematic hero environment
═══════════════════════════════════════════════════════════════ */
export default function HeroScene() {
  const [drawPhase, setDrawPhase] = useState('intro')

  return (
    <>
      <color attach="background" args={['#040408']} />
      <fog attach="fog" args={['#040408', 10, 22]} />

      <CameraRig drawPhase={drawPhase} />
      <SceneLights drawPhase={drawPhase} />

      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.4} />

        {/* Real FBX katana with cinematic draw animation */}
        <KatanaModel
          animate={true}
          idleFloat={true}
          drawDirection={1}
          onDrawComplete={() => setDrawPhase('drawn')}
          position={[0, 0, 0]}
          rotation={[0.04, 0.1, -0.14]}
        />

        <Particles count={500} spread={7} color="#8d7748" size={0.010} speed={0.12} />
        <Particles count={180} spread={3.5} color="#3a3a60" size={0.007} speed={0.07} />

        <Floor />
        <AtmosphereLayers />
      </Suspense>

      <EffectComposer>
        <Bloom
          intensity={drawPhase === 'drawn' ? 1.6 : 0.5}
          luminanceThreshold={0.55}
          luminanceSmoothing={0.9}
          mipmapBlur
          blendFunction={BlendFunction.ADD}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={[0.0003, 0.0003]}
        />
        <Vignette
          offset={0.3}
          darkness={drawPhase === 'drawn' ? 0.8 : 0.96}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>
    </>
  )
}
