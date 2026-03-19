import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Particles({ count = 600, spread = 6, color = '#8d7748', size = 0.012, speed = 0.15 }) {
  const meshRef = useRef()
  const timeRef = useRef(0)

  const { positions, velocities, phases } = useMemo(() => {
    const positions  = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const phases     = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3]     = (Math.random() - 0.5) * spread
      positions[i3 + 1] = (Math.random() - 0.5) * spread * 0.6
      positions[i3 + 2] = (Math.random() - 0.5) * spread * 0.5

      velocities[i3]     = (Math.random() - 0.5) * 0.002
      velocities[i3 + 1] = Math.random() * 0.003 + 0.001
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.001

      phases[i] = Math.random() * Math.PI * 2
    }
    return { positions, velocities, phases }
  }, [count, spread])

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    return g
  }, [positions])

  useFrame((_, delta) => {
    if (!meshRef.current) return
    timeRef.current += delta * speed

    const pos = meshRef.current.geometry.attributes.position
    const arr = pos.array

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      arr[i3]     += velocities[i3]     + Math.sin(timeRef.current + phases[i]) * 0.0005
      arr[i3 + 1] += velocities[i3 + 1]
      arr[i3 + 2] += velocities[i3 + 2]

      // Reset when drifted too far up
      if (arr[i3 + 1] > spread * 0.3) {
        arr[i3]     = (Math.random() - 0.5) * spread
        arr[i3 + 1] = -spread * 0.3
        arr[i3 + 2] = (Math.random() - 0.5) * spread * 0.5
      }
    }

    pos.needsUpdate = true
  })

  return (
    <points ref={meshRef} geometry={geo}>
      <pointsMaterial
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ─── Ember particles (warm forge color variant) ─── */
export function EmberParticles({ count = 200, spread = 4 }) {
  const meshRef = useRef()
  const timeRef = useRef(0)

  const { positions, velocities } = useMemo(() => {
    const positions  = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3]     = (Math.random() - 0.5) * spread
      positions[i3 + 1] = (Math.random() - 0.5) * 1.5
      positions[i3 + 2] = (Math.random() - 0.5) * spread * 0.4
      velocities[i3]     = (Math.random() - 0.5) * 0.004
      velocities[i3 + 1] = Math.random() * 0.006 + 0.002
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.002
    }
    return { positions, velocities }
  }, [count, spread])

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    return g
  }, [positions])

  useFrame((_, delta) => {
    if (!meshRef.current) return
    timeRef.current += delta

    const pos = meshRef.current.geometry.attributes.position
    const arr = pos.array

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      arr[i3]     += velocities[i3]
      arr[i3 + 1] += velocities[i3 + 1]
      arr[i3 + 2] += velocities[i3 + 2]
      if (arr[i3 + 1] > 2) {
        arr[i3]     = (Math.random() - 0.5) * spread
        arr[i3 + 1] = -1.5
        arr[i3 + 2] = (Math.random() - 0.5) * spread * 0.4
      }
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={meshRef} geometry={geo}>
      <pointsMaterial
        color="#ff6020"
        size={0.018}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
