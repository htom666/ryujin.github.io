import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import KatanaModel from './KatanaModel'

export default function ConfiguratorScene({ config }) {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.2) * 0.18
    }
  })

  return (
    <>
      <color attach="background" args={['#080810']} />
      <ambientLight intensity={0.04} color="#1a1a2a" />
      <directionalLight position={[-3, 4, 2]} intensity={3.8} color="#e8ecf5" />
      <directionalLight position={[4, 0, -3]} intensity={1.6} color="#8090b8" />
      <pointLight position={[0, -2, 1]} intensity={0.7} color="#7a1111" distance={5} decay={2} />

      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.5} />
        <group ref={groupRef}>
          <Float speed={0.6} floatIntensity={0.1} rotationIntensity={0.04}>
            <KatanaModel
              animate={false}
              idleFloat={false}
              position={[0, 0, 0]}
              rotation={[0.05, 0, -0.12]}
            />
          </Float>
        </group>
      </Suspense>

      <EffectComposer>
        <Bloom intensity={1.5} luminanceThreshold={0.6} luminanceSmoothing={0.85} mipmapBlur />
        <Vignette offset={0.4} darkness={0.88} blendFunction={BlendFunction.NORMAL} />
      </EffectComposer>
    </>
  )
}
