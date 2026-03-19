import { useRef, useEffect, useMemo } from 'react'
import { useFBX } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'

/* ─────────────────────────────────────────────────────────────
   RYUJIN — Real FBX katana model loader
   Handles normalization, material upgrade, and draw animation
───────────────────────────────────────────────────────────── */

const TARGET_SIZE   = 3.6
const SAYA_KEYWORDS = ['saya', 'sheath', 'scabbard', 'cover', 'case', 'house', 'koshi', 'fourreau', 'gaine']

/* ─── Find the scabbard object in the FBX hierarchy ─── */
function findSaya(root) {
  let byName = null
  root.traverse(child => {
    if (!byName) {
      const n = (child.name || '').toLowerCase()
      if (SAYA_KEYWORDS.some(k => n.includes(k))) byName = child
    }
  })
  if (byName) return byName

  // Fallback: assume the two largest top-level children are blade + saya.
  // Return whichever has its centroid further from origin.
  if (root.children.length >= 2) {
    const boxA = new THREE.Box3().setFromObject(root.children[0])
    const boxB = new THREE.Box3().setFromObject(root.children[1])
    const cA   = boxA.getCenter(new THREE.Vector3()).length()
    const cB   = boxB.getCenter(new THREE.Vector3()).length()
    // The saya usually wraps the blade so is larger — pick the one with bigger volume
    const sA   = boxA.getSize(new THREE.Vector3())
    const sB   = boxB.getSize(new THREE.Vector3())
    const volA = sA.x * sA.y * sA.z
    const volB = sB.x * sB.y * sB.z
    return volA > volB ? root.children[0] : root.children[1]
  }
  return null
}

/* ─── Normalize model to TARGET_SIZE and center it ─── */
function normalizeModel(model) {
  const box    = new THREE.Box3().setFromObject(model)
  const size   = box.getSize(new THREE.Vector3())
  const maxDim = Math.max(size.x, size.y, size.z)

  model.scale.setScalar(TARGET_SIZE / maxDim)

  // Re-center after scaling
  const box2   = new THREE.Box3().setFromObject(model)
  const center = box2.getCenter(new THREE.Vector3())
  model.position.x -= center.x
  model.position.y -= center.y
  model.position.z -= center.z

  const longestAxis = size.x > size.z ? 'x' : 'z'
  return { longestAxis, size }
}

/* ─── Upgrade materials to PBR physical materials ─── */
function upgradeMesh(mesh) {
  if (!mesh.isMesh) return

  const name  = (mesh.name || '').toLowerCase()
  const isSayaNode = SAYA_KEYWORDS.some(k => name.includes(k))

  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]

  mesh.material = mats.map(m => {
    const color     = m?.color?.clone?.()  ?? new THREE.Color('#b8c0c8')
    const map       = m?.map               ?? null
    const normalMap = m?.normalMap         ?? null

    // Detect if the material looks metallic (light/silver color) or is named like a blade part
    const isMetalByColor = color && color.r > 0.55 && color.g > 0.55 && color.b > 0.55
    const isMetalByName  = ['blade', 'katana', 'ken', 'ha', 'sword', 'steel', 'metal', 'tsuba', 'iron', 'guard']
                             .some(k => name.includes(k))

    if (!isSayaNode && (isMetalByColor || isMetalByName)) {
      // Blade / metallic fittings — high-gloss steel
      return new THREE.MeshPhysicalMaterial({
        color, map, normalMap,
        metalness: 0.97,
        roughness: 0.06,
        envMapIntensity: 3.0,
        reflectivity: 1.0,
        side: THREE.DoubleSide,
      })
    }

    // Saya / tsuka / wooden / lacquered surface
    return new THREE.MeshPhysicalMaterial({
      color, map, normalMap,
      metalness: 0.04,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.8,
    })
  })

  if (Array.isArray(mesh.material) && mesh.material.length === 1) {
    mesh.material = mesh.material[0]
  }

  mesh.castShadow    = true
  mesh.receiveShadow = true
}

/* ═══════════════════════════════════════════════════════════════
   KatanaModel — main component
═══════════════════════════════════════════════════════════════ */
export default function KatanaModel({
  animate       = true,    // run the draw-from-saya intro animation
  idleFloat     = true,    // gentle floating after animation
  onDrawComplete,          // callback when draw finishes
  drawDirection = 1,       // 1 or -1 — which way the saya slides off
  ...props
}) {
  const fbx      = useFBX('/katana.fbx')
  const groupRef = useRef()
  const glintRef = useRef()
  const hasAnimated = useRef(false)

  /* ── Clone + normalize (memoized so it only runs once) ── */
  const { model, saya, bladeAxis } = useMemo(() => {
    const clone = fbx.clone(true)
    const { longestAxis } = normalizeModel(clone)
    const sayaNode = findSaya(clone)

    console.log(
      '[RYUJIN] FBX hierarchy:',
      clone.children.map(c => `"${c.name || '(unnamed)'}" [${c.type}]`).join(', ')
    )
    if (sayaNode) console.log('[RYUJIN] Saya identified:', sayaNode.name || '(unnamed)')
    else          console.log('[RYUJIN] Could not identify saya — animating as one piece')

    return { model: clone, saya: sayaNode, bladeAxis: longestAxis }
  }, [fbx])

  /* ── Upgrade all materials ── */
  useEffect(() => {
    model.traverse(upgradeMesh)
  }, [model])

  /* ─── Cinematic draw animation ──────────────────────────────── */
  useEffect(() => {
    if (!animate || !groupRef.current || hasAnimated.current) return
    hasAnimated.current = true

    const g  = groupRef.current
    const gl = glintRef.current

    // Initial state — hidden below
    g.visible = false
    gsap.set(g.position, { y: -1.8 })

    const tl = gsap.timeline({ delay: 4.2 })

    /* 1. EMERGE — katana rises from dark */
    tl.set(g, { visible: true })
    tl.to(g.position, {
      y: 0,
      duration: 2.0,
      ease: 'power3.out',
    }, 0)
    // Subtle rotation as it appears — like it's catching balance
    tl.fromTo(g.rotation, { z: 0.08 }, { z: 0, duration: 2.0, ease: 'power2.out' }, 0)

    /* 2. PAUSE — atmosphere, viewer adjusts */
    // (implicit pause from next label being at +=0.6)

    /* 3. DRAW — saya slides off the blade */
    if (saya) {
      const dist = TARGET_SIZE * 1.05 * drawDirection
      const ax   = bladeAxis

      // Store original position
      const origPos = { x: saya.position.x, y: saya.position.y, z: saya.position.z }

      // Slight saya pull before the main slide — like hesitation
      tl.to(saya.position, {
        [ax]: origPos[ax] + dist * 0.05,
        duration: 0.25,
        ease: 'power2.out',
      }, '+=0.6')

      // Main draw — blade slides free
      tl.to(saya.position, {
        [ax]: origPos[ax] + dist,
        duration: 2.0,
        ease: 'power2.inOut',
      })

      // Saya fades as it clears the frame
      saya.traverse(child => {
        if (child.isMesh) {
          const mat = Array.isArray(child.material) ? child.material : [child.material]
          mat.forEach(m => { m.transparent = true })
          tl.to(mat, { opacity: 0, duration: 0.5, ease: 'power2.in' }, '-=0.4')
        }
      })
    }

    /* 4. GLINT SWEEP — light travels the full blade length */
    const half = TARGET_SIZE * 0.52
    const start = bladeAxis === 'x' ? { x: -half, y: 0.05, z: 0 } : { x: 0, y: 0.05, z: -half }
    const end   = bladeAxis === 'x' ? { x:  half, y: 0.05, z: 0 } : { x: 0, y: 0.05, z:  half }

    if (gl) {
      tl.set(gl, { intensity: 0 })
      tl.to(gl.position, { ...start, duration: 0 }, saya ? '-=0.2' : '+=0.2')
      tl.to(gl.position, { ...end, duration: 1.1, ease: 'power2.inOut' })
      tl.to(gl, { intensity: 4, duration: 0.15 }, '<')
      tl.to(gl, { intensity: 0, duration: 0.5, ease: 'power2.in' }, '-=0.3')
    }

    /* 5. SETTLE — subtle camera-like sway settles */
    tl.to(g.rotation, { y: 0.06, duration: 1.5, ease: 'power2.out' }, '-=0.3')

    /* 6. COMPLETE */
    tl.call(() => onDrawComplete?.())

    return () => tl.kill()
  }, [animate, saya, bladeAxis, drawDirection, onDrawComplete])

  /* ─── Idle float after draw ─── */
  useFrame(({ clock }) => {
    if (!idleFloat || !groupRef.current) return
    const t = clock.getElapsedTime()
    groupRef.current.position.y = Math.sin(t * 0.38) * 0.045
  })

  return (
    <group ref={groupRef} {...props}>
      {/* High-intensity glint that sweeps the blade during draw */}
      <pointLight
        ref={glintRef}
        color="#d8eeff"
        intensity={0}
        distance={1.4}
        decay={2}
        position={[0, 0.05, 0]}
      />
      <primitive object={model} />
    </group>
  )
}
