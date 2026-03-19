import { useRef, useState, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Html } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import KatanaModel from './KatanaModel'

const PARTS = [
  {
    id: 'blade',
    label: 'Ha — Blade',
    material: 'Tamahagane steel, 1095 high-carbon',
    technique: 'Differential hardening',
    desc: 'Folded 16 times. Edge hardness 60+ HRC.',
    labelOffset: [0, 0.9, 0],
  },
  {
    id: 'tsuba',
    label: 'Tsuba — Guard',
    material: 'Iron alloy, antiqued finish',
    technique: 'Hand-engraved motifs',
    desc: 'Dragon scales engraved at 0.3mm depth.',
    labelOffset: [-0.8, 0.6, 0.2],
  },
  {
    id: 'tsuka',
    label: 'Tsuka — Handle',
    material: 'Ray skin (same), black silk ito',
    technique: 'Hishi-maki diagonal wrap',
    desc: '24 layers of silk binding over samegawa.',
    labelOffset: [-1.5, 0.5, 0],
  },
  {
    id: 'kissaki',
    label: 'Kissaki — Point',
    material: 'Integral — same steel',
    technique: 'Hand-polished yokote line',
    desc: 'Mirror-polished to 30,000 grit.',
    labelOffset: [1.5, 0.5, 0],
  },
]

function PartLabel({ part, active, onClick }) {
  return (
    <Html position={part.labelOffset} center distanceFactor={4} style={{ pointerEvents: 'auto' }}>
      <div
        onClick={() => onClick(part.id)}
        style={{
          color: active ? '#f2eee8' : '#6f7378',
          fontFamily: "'Outfit', sans-serif",
          fontSize: '11px',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          cursor: 'none',
          textAlign: 'center',
          transition: 'color 0.4s ease',
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
      >
        <div style={{
          width: '1px',
          height: active ? '44px' : '24px',
          background: active
            ? 'linear-gradient(#8d7748, transparent)'
            : 'linear-gradient(#6f7378, transparent)',
          margin: '0 auto 8px',
          transition: 'all 0.4s ease',
        }} />
        {part.label}
        {active && (
          <div style={{
            marginTop: '6px',
            color: '#9a9fa5',
            fontSize: '9px',
            letterSpacing: '0.1em',
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            maxWidth: '160px',
          }}>
            {part.material}
          </div>
        )}
      </div>
    </Html>
  )
}

export default function CraftsmanshipScene({ explodedFactor = 0 }) {
  const [activePart, setActivePart] = useState(null)
  const groupRef = useRef()

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.08) * 0.1
    }
  })

  return (
    <>
      <color attach="background" args={['#080810']} />
      <ambientLight intensity={0.05} color="#1a1a2a" />
      <directionalLight position={[-3, 5, 2]} intensity={3.5} color="#dde4f0" />
      <directionalLight position={[5, -1, -2]} intensity={1.4} color="#708090" />
      <pointLight position={[0, -2, 2]} intensity={0.8} color="#7a1111" distance={6} decay={2} />

      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.5} />

        <group ref={groupRef}>
          <KatanaModel
            animate={false}
            idleFloat={false}
            position={[0, 0, 0]}
            rotation={[0.04, 0.05, -0.1]}
          />

          {PARTS.map(part => (
            <PartLabel
              key={part.id}
              part={part}
              active={activePart === part.id}
              onClick={(id) => setActivePart(activePart === id ? null : id)}
            />
          ))}
        </group>
      </Suspense>

      <EffectComposer>
        <Bloom intensity={1.3} luminanceThreshold={0.65} luminanceSmoothing={0.85} mipmapBlur />
        <Vignette offset={0.38} darkness={0.9} blendFunction={BlendFunction.NORMAL} />
      </EffectComposer>
    </>
  )
}
