import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ─────────────────────────────────────────────────────────────
   Procedural Katana — full blade + fittings
   X axis = blade length (handle at -0.7 → tip at +2.5)
   Y axis = height/thickness
   Z axis = width
───────────────────────────────────────────────────────────── */

function createBladeGeometry() {
  const length = 2.5
  const segments = 80
  const baseHW = 0.018   // half-width at base
  const baseHT = 0.005   // half-thickness at base

  // Cross-section profile [y, z] — asymmetric diamond (single edge)
  const profile = [
    [baseHT * 0.6,  0],           // mune (spine) top
    [0,             baseHW],      // right shoulder
    [-baseHT * 0.5, baseHW * 0.8],// ha-right (cutting edge)
    [-baseHT * 0.5, -baseHW * 0.8],// ha-left
    [0,             -baseHW],     // left shoulder
    [baseHT * 0.4,  0],           // mune bottom connect
  ]
  const n = profile.length

  const verts = []
  const idxs  = []
  const uvArr = []

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const x = t * length

    // Taper: kissaki starts at 80% length
    let taper = 1
    if (t > 0.80) {
      const kt = (t - 0.80) / 0.20
      taper = 1 - kt * kt
      taper = Math.max(0.001, taper)
    } else {
      taper = 1 - t * 0.06
    }

    for (let j = 0; j < n; j++) {
      const [py, pz] = profile[j]
      verts.push(x, py * taper, pz * taper)
      uvArr.push(t, j / n)
    }
  }

  for (let i = 0; i < segments; i++) {
    const a = i * n
    const b = (i + 1) * n
    for (let j = 0; j < n; j++) {
      const jn = (j + 1) % n
      idxs.push(a + j, b + j, b + jn)
      idxs.push(a + j, b + jn, a + jn)
    }
  }

  // Tip cap — fan to centroid of last segment
  const tipBase = segments * n
  const tipCenter = verts.length / 3
  const lastX = length
  verts.push(lastX, 0, 0)
  uvArr.push(1, 0.5)
  for (let j = 0; j < n; j++) {
    const jn = (j + 1) % n
    idxs.push(tipBase + j, tipCenter, tipBase + jn)
  }

  // Base cap
  const baseCenter = verts.length / 3
  verts.push(0, 0, 0)
  uvArr.push(0, 0.5)
  for (let j = 0; j < n; j++) {
    const jn = (j + 1) % n
    idxs.push(j, baseCenter, jn)
  }

  const geo = new THREE.BufferGeometry()
  geo.setIndex(idxs)
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.setAttribute('uv',       new THREE.Float32BufferAttribute(uvArr, 2))
  geo.computeVertexNormals()
  return geo
}

function createTsubaGeometry() {
  // Circular guard with slight octagonal detail
  const geo = new THREE.CylinderGeometry(0.075, 0.075, 0.012, 24, 1)
  return geo
}

function createTsukaGeometry() {
  // Tapered handle
  const geo = new THREE.CylinderGeometry(0.018, 0.022, 0.72, 16, 1)
  return geo
}

function createSayaGeometry() {
  // Scabbard — slightly larger than blade, runs same length
  const length = 2.55
  const segments = 30
  const r = 0.030
  const verts = []
  const idxs  = []
  const uvArr = []
  const n = 10

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const x = t * length
    let taper = 1
    if (t > 0.85) taper = 1 - ((t - 0.85) / 0.15)
    for (let j = 0; j < n; j++) {
      const angle = (j / n) * Math.PI * 2
      verts.push(x, Math.sin(angle) * r * taper * 0.45, Math.cos(angle) * r * taper)
      uvArr.push(t, j / n)
    }
  }
  for (let i = 0; i < segments; i++) {
    const a = i * n, b = (i + 1) * n
    for (let j = 0; j < n; j++) {
      const jn = (j + 1) % n
      idxs.push(a + j, b + j, b + jn)
      idxs.push(a + j, b + jn, a + jn)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setIndex(idxs)
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.setAttribute('uv',       new THREE.Float32BufferAttribute(uvArr, 2))
  geo.computeVertexNormals()
  return geo
}

/* ─── Material factories ─── */
const bladeMat = () => new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#c8cdd3'),
  metalness: 0.96,
  roughness: 0.08,
  reflectivity: 1.0,
  envMapIntensity: 2.5,
  side: THREE.DoubleSide,
})

const tsubaMat = () => new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#1e1e1e'),
  metalness: 0.85,
  roughness: 0.35,
  envMapIntensity: 1.2,
})

const tsukaMat = () => new THREE.MeshStandardMaterial({
  color: new THREE.Color('#100a06'),
  roughness: 0.92,
  metalness: 0.02,
})

const kashiraMat = () => new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#1a1a1a'),
  metalness: 0.9,
  roughness: 0.25,
  envMapIntensity: 1.5,
})

const sayaMat = () => new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#0e0e14'),
  metalness: 0.05,
  roughness: 0.15,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05,
  reflectivity: 0.9,
})

/* ─── Katana Mesh Component ─── */
export default function KatanaMesh({
  showSaya = false,
  sayaOffset = 0,
  explodedFactor = 0,
  highlightPart = null,
  idleRotate = true,
  ...props
}) {
  const groupRef   = useRef()
  const bladeRef   = useRef()
  const tsubaRef   = useRef()
  const tsukaRef   = useRef()
  const sayaRef    = useRef()
  const glintRef   = useRef()

  const bladeGeo = useMemo(() => createBladeGeometry(),  [])
  const tsubaGeo = useMemo(() => createTsubaGeometry(),  [])
  const tsukaGeo = useMemo(() => createTsukaGeometry(),  [])
  const sayaGeo  = useMemo(() => createSayaGeometry(),   [])

  const bMat   = useMemo(() => bladeMat(),   [])
  const tsMat  = useMemo(() => tsubaMat(),   [])
  const tkMat  = useMemo(() => tsukaMat(),   [])
  const kMat   = useMemo(() => kashiraMat(), [])
  const sMat   = useMemo(() => sayaMat(),    [])

  useEffect(() => {
    return () => {
      ;[bladeGeo, tsubaGeo, tsukaGeo, sayaGeo, bMat, tsMat, tkMat, kMat, sMat]
        .forEach(obj => obj?.dispose?.())
    }
  }, [])

  // Glint point light traveling along blade
  useFrame(({ clock }) => {
    if (!glintRef.current) return
    const t = (Math.sin(clock.getElapsedTime() * 0.4) * 0.5 + 0.5)
    glintRef.current.position.x = t * 2.4
    glintRef.current.intensity   = 1.5 + Math.sin(clock.getElapsedTime() * 2) * 0.5

    if (idleRotate && groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.06
      groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.1) * 0.02
    }
  })

  // Exploded positions for craftsmanship section
  const explodedPositions = {
    blade:  [0, explodedFactor * 1.2, 0],
    tsuba:  [0, -explodedFactor * 0.4, explodedFactor * 0.8],
    tsuka:  [0, -explodedFactor * 0.6, -explodedFactor * 0.5],
    kashira:[0, -explodedFactor * 0.9, 0],
    saya:   [0, explodedFactor * 0.8, explodedFactor * 0.3],
  }

  return (
    <group ref={groupRef} {...props}>

      {/* Moving glint light along the blade */}
      <pointLight ref={glintRef} color="#e8eef5" intensity={1.5} distance={1.2} decay={2} position={[1.2, 0.05, 0]} />

      {/* ── Blade ── */}
      <group position={explodedPositions.blade}>
        <mesh ref={bladeRef} geometry={bladeGeo} rotation={[0, 0, 0]}>
          <primitive object={bMat} />
        </mesh>
        {/* Hamon line — emissive highlight */}
        <mesh position={[1.1, -0.0045, 0]} rotation={[0, 0, 0]}>
          <boxGeometry args={[2.2, 0.0008, 0.036]} />
          <meshStandardMaterial color="#ffffff" emissive="#b8c8d8" emissiveIntensity={0.15} transparent opacity={0.6} />
        </mesh>
      </group>

      {/* ── Habaki (blade collar) ── */}
      <group position={[0.025, explodedPositions.tsuba[1] * 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.026, 0.06, 16]} />
          <meshPhysicalMaterial color="#5a4a2a" metalness={0.9} roughness={0.2} envMapIntensity={1.5} />
        </mesh>
      </group>

      {/* ── Tsuba (guard) ── */}
      <group position={[-0.025 + explodedPositions.tsuba[0], explodedPositions.tsuba[1], explodedPositions.tsuba[2]]}>
        <mesh ref={tsubaRef} geometry={tsubaGeo} rotation={[0, 0, Math.PI / 2]}>
          <primitive object={tsMat} />
        </mesh>
        {/* Tsuba detail ring */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.065, 0.003, 8, 24]} />
          <meshPhysicalMaterial color="#8d7748" metalness={0.95} roughness={0.15} envMapIntensity={2} />
        </mesh>
      </group>

      {/* ── Seppa (spacers) ── */}
      {[-0.06, -0.07].map((ox, i) => (
        <mesh key={i} position={[ox, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.006, 16]} />
          <meshPhysicalMaterial color="#4a3a1a" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      {/* ── Tsuka (handle) ── */}
      <group position={[
        -0.43 + explodedPositions.tsuka[0],
        explodedPositions.tsuka[1],
        explodedPositions.tsuka[2]
      ]}>
        <mesh ref={tsukaRef} geometry={tsukaGeo} rotation={[0, 0, Math.PI / 2]}>
          <primitive object={tkMat} />
        </mesh>

        {/* Tsuka wrap — diagonal bands */}
        {Array.from({ length: 12 }, (_, i) => {
          const xPos = -0.3 + i * 0.055
          return (
            <mesh key={i} position={[xPos, 0, 0]} rotation={[Math.PI * 0.08, 0, Math.PI / 2]}>
              <torusGeometry args={[0.022, 0.003, 6, 14]} />
              <meshStandardMaterial color="#1a0a05" roughness={0.95} metalness={0} />
            </mesh>
          )
        })}

        {/* Menuki (ornamental grip jewels) */}
        {[[-0.18, 0, 0.024], [0.1, 0, -0.024]].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshPhysicalMaterial color="#8d7748" metalness={0.95} roughness={0.1} envMapIntensity={3} />
          </mesh>
        ))}
      </group>

      {/* ── Kashira (pommel) ── */}
      <group position={[
        -0.82 + explodedPositions.kashira[0],
        explodedPositions.kashira[1],
        explodedPositions.kashira[2]
      ]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.018, 0.052, 14]} />
          <primitive object={kMat} />
        </mesh>
      </group>

      {/* ── Saya (scabbard) — optional ── */}
      {showSaya && (
        <group position={[sayaOffset, -0.008, 0]}>
          <mesh ref={sayaRef} geometry={sayaGeo}>
            <primitive object={sMat} />
          </mesh>
          {/* Koiguchi (scabbard mouth fitting) */}
          <mesh position={[-0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.034, 0.04, 16]} />
            <meshPhysicalMaterial color="#1a1a24" metalness={0.5} roughness={0.2} clearcoat={1} />
          </mesh>
          {/* Sageo attachment point */}
          <mesh position={[0.8, -0.034, 0]}>
            <boxGeometry args={[0.06, 0.012, 0.012]} />
            <meshPhysicalMaterial color="#8d7748" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

    </group>
  )
}
