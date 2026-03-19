/**
 * ConfiguratorViewer.jsx
 * Imperative Three.js configurator — swaps full GLB models on guard change,
 * applies material overrides live for blade finish / wrap color / saya finish.
 *
 * Props
 *   config : { blade, guard, wrap, saya, engraving, stand }
 *            each is a { id, label, price } object from ConfiguratorSection
 */
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader }               from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls }            from 'three/examples/jsm/controls/OrbitControls.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { RoomEnvironment }          from 'three/examples/jsm/environments/RoomEnvironment.js'

const D = THREE.MathUtils.degToRad

/* ─── Model routing ─────────────────────────────────────────────────────────── */
const GUARD_TO_MODEL = {
  marugata:  '/katana_01.glb',
  kikkogata: '/katana_02.glb',
  engraved:  '/katana_03.glb',
}

// Combined sword+stand models — Black Oak stand
const GUARD_TO_BLACKOAK_MODEL = {
  marugata:  '/swos_01.glb',
  kikkogata: '/swos_02.glb',
  engraved:  '/swos_03.glb',
}

// Combined sword+stand models — Brushed Steel stand
const GUARD_TO_STEEL_MODEL = {
  marugata:  '/swos_v2_01.glb',
  kikkogata: '/swos_v2_02.glb',
  engraved:  '/swos_v2_03.glb',
}

function getModelPath(guardId, standId) {
  if (standId === 'black-oak') {
    return GUARD_TO_BLACKOAK_MODEL[guardId] ?? GUARD_TO_MODEL[guardId]
  }
  if (standId === 'steel') {
    return GUARD_TO_STEEL_MODEL[guardId] ?? GUARD_TO_MODEL[guardId]
  }
  return GUARD_TO_MODEL[guardId]
}

const STAND_TO_MODEL = {
  'black-oak': '/stand1.glb',
  'steel':     '/stand2.glb',
}

// Per-model forced rotation (skips auto-orient). Specify any subset of x/y/z.
const MODEL_FORCED_ROTATION = {
  '/katana_01.glb': { z: 0, y: D(20) },
  '/katana_02.glb': { z: 0, y: D(20) },
  '/katana_03.glb': { z: 0, y: D(20) },
}

/**
 * For each model, which mesh node-names map to which material role.
 * All 3 swords now use the same clean naming convention from Blender.
 */
const SHARED_ROLES = { blade: ['Blade'], wrap: ['Wrap'], saya: ['Saya'] }
const MODEL_ROLES = {
  '/katana_01.glb': SHARED_ROLES,
  '/katana_02.glb': SHARED_ROLES,
  '/katana_03.glb': SHARED_ROLES,
}

/* ─── Material presets ──────────────────────────────────────────────────────── */
const BLADE_PRESETS = {
  mirror:   { roughness: 0.03, metalness: 0.97, color: new THREE.Color(0xd4d4d4) },
  brushed:  { roughness: 0.42, metalness: 0.85, color: new THREE.Color(0xb0b0b0) },
  satin:    { roughness: 0.58, metalness: 0.72, color: new THREE.Color(0xababab) },
  kurouchi: { roughness: 0.78, metalness: 0.42, color: new THREE.Color(0x1a1818) },
}

const WRAP_COLORS = {
  black:   new THREE.Color(0x111111),
  crimson: new THREE.Color(0x5c0000),
  navy:    new THREE.Color(0x001040),
  white:   new THREE.Color(0xe0dcd0),
}

const SAYA_PRESETS = {
  'black-lacquer': { roughness: 0.06, metalness: 0.0,  color: new THREE.Color(0x080808) },
  'red-lacquer':   { roughness: 0.08, metalness: 0.0,  color: new THREE.Color(0x5a0808) },
  'raw-wood':      { roughness: 0.88, metalness: 0.0,  color: new THREE.Color(0xc4a45a) },
  carbon:          { roughness: 0.28, metalness: 0.12, color: new THREE.Color(0x252525) },
}

// Engraving — emissive glow on blade surface to suggest etched decoration
const ENGRAVING_PRESETS = {
  none:   { emissive: new THREE.Color(0x000000), emissiveIntensity: 0 },
  dragon: { emissive: new THREE.Color(0x6b0f0f), emissiveIntensity: 0.4 },
  waves:  { emissive: new THREE.Color(0x0a1a3a), emissiveIntensity: 0.4 },
  custom: { emissive: new THREE.Color(0x3a2800), emissiveIntensity: 0.5 },
}

/* ─── helpers ───────────────────────────────────────────────────────────────── */
function eachMat(meshes, fn) {
  for (const m of meshes) {
    const mats = Array.isArray(m.material) ? m.material : [m.material]
    mats.forEach(fn)
  }
}

/* ─── component ─────────────────────────────────────────────────────────────── */
export default function ConfiguratorViewer({ config }) {
  const mountRef = useRef(null)

  const liveRef = useRef({
    blades:    [],
    wraps:     [],
    sayas:     [],
    allMeshes: [],
    fadeVal:    1,
    fadeTarget: 1,
    isLoading:  false,
    currentPath: null,
    pendingPath: null,
    config:      null,   // always-current full config copy
  })

  // Refs to functions defined inside setup effect (so other effects can call them)
  const applyMatsRef  = useRef(null)
  const loadModelRef  = useRef(null)

  /* ── Main setup (runs once) ────────────────────────────────────────────── */
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // Reset stale state from any previous mount (React StrictMode runs effects twice)
    const s0 = liveRef.current
    s0.isLoading  = false
    s0.currentPath = null
    s0.pendingPath = null
    s0.blades = []; s0.wraps = []; s0.sayas = []; s0.allMeshes = []
    s0.fadeVal = 1; s0.fadeTarget = 1

    RectAreaLightUniformsLib.init()

    // ── renderer ─────────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({
      antialias: true, alpha: true, powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace   = THREE.SRGBColorSpace
    renderer.toneMapping        = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.3
    mount.appendChild(renderer.domElement)

    // ── scene + camera ────────────────────────────────────────────────────────
    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 200)
    camera.position.set(0, 0, 5)

    // ── Environment map — drives all PBR reflections ───────────────────────────
    const pmrem = new THREE.PMREMGenerator(renderer)
    pmrem.compileEquirectangularShader()
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture   // metallic surfaces now reflect environment
    pmrem.dispose()

    // ── Lights — minimal, let env map do the heavy lifting ───────────────────
    // Key: warm, top-front — defines shape
    const key = new THREE.DirectionalLight(0xfff4e0, 1.0)
    key.position.set(-2, 3, 3); scene.add(key)

    // Rim: cool blue-steel from behind — classic blade edge highlight
    const rim = new THREE.DirectionalLight(0x99bbdd, 0.8)
    rim.position.set(1, -1, -4); scene.add(rim)

    // Soft ambient — stops shadows going fully black
    scene.add(new THREE.HemisphereLight(0x222233, 0x111111, 0.6))

    // Animated blade shimmer
    const shineA = new THREE.PointLight(0xffffff, 1.8, 4.0, 2)
    const shineB = new THREE.PointLight(0xc8e0ff, 0.9, 3.0, 2)
    scene.add(shineA); scene.add(shineB)
    const clock = new THREE.Clock()

    // ── OrbitControls ─────────────────────────────────────────────────────────
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan       = false
    controls.enableDamping   = true
    controls.dampingFactor   = 0.05
    controls.autoRotate      = true
    controls.autoRotateSpeed = 0.5
    controls.minPolarAngle   = D(20)
    controls.maxPolarAngle   = D(160)

    let resumeTimer = null
    const pauseRotate = () => {
      controls.autoRotate = false
      clearTimeout(resumeTimer)
      resumeTimer = setTimeout(() => { controls.autoRotate = true }, 3000)
    }
    renderer.domElement.addEventListener('pointerdown', pauseRotate)

    // ── resize ────────────────────────────────────────────────────────────────
    function syncSize() {
      const w = mount.clientWidth  || mount.offsetWidth  || mount.parentElement?.clientWidth  || 800
      const h = mount.clientHeight || mount.offsetHeight || mount.parentElement?.clientHeight || 500
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(syncSize)
    ro.observe(mount)
    syncSize()
    // Re-sync after first paint and after layout settles (vh units may resolve late)
    requestAnimationFrame(syncSize)
    setTimeout(syncSize, 200)

    const s = liveRef.current
    let sceneModel = null   // the THREE.Group currently in the scene

    // ── applyMaterials ────────────────────────────────────────────────────────
    function applyMaterials(cfg) {
      if (!cfg) return
      const bp = BLADE_PRESETS[cfg.blade?.id]       ?? BLADE_PRESETS.mirror
      const wc = WRAP_COLORS[cfg.wrap?.id]           ?? WRAP_COLORS.black
      const sp = SAYA_PRESETS[cfg.saya?.id]          ?? SAYA_PRESETS['black-lacquer']
      const ep = ENGRAVING_PRESETS[cfg.engraving?.id] ?? ENGRAVING_PRESETS.none

      eachMat(s.blades, m => {
        m.color?.copy(bp.color)
        m.metalness        = bp.metalness
        m.roughness        = bp.roughness
        if (m.emissive) m.emissive.copy(ep.emissive)
        m.emissiveIntensity = ep.emissiveIntensity
        m.needsUpdate = true
      })
      eachMat(s.wraps, m => {
        m.color?.copy(wc)
        m.needsUpdate = true
      })
      eachMat(s.sayas, m => {
        m.color?.copy(sp.color)
        m.metalness   = sp.metalness
        m.roughness   = sp.roughness
        m.needsUpdate = true
      })
    }
    applyMatsRef.current = applyMaterials

    // ── loadModel ──────────────────────────────────────────────────────────────
    function loadModel(path) {
      if (s.isLoading) return
      s.isLoading   = true
      s.currentPath = path

      new GLTFLoader().load(
        path,
        (gltf) => {
          // Remove previous model
          if (sceneModel) { scene.remove(sceneModel); sceneModel = null }

          const model = gltf.scene
          const roles = MODEL_ROLES[path] ?? { blade: [], wrap: [], saya: [] }

          // ── Auto-orient ───────────────────────────────────────────────────
          model.updateMatrixWorld(true)
          let box  = new THREE.Box3().setFromObject(model)
          let size = box.getSize(new THREE.Vector3())

          // Apply forced rotation for known models, otherwise auto-orient to horizontal
          const forcedRot = MODEL_FORCED_ROTATION[path]
          if (forcedRot !== undefined) {
            if (forcedRot.x !== undefined) model.rotation.x = forcedRot.x
            if (forcedRot.y !== undefined) model.rotation.y = forcedRot.y
            if (forcedRot.z !== undefined) model.rotation.z = forcedRot.z
          } else if (size.y > size.x * 1.2) {
            // Model is stored vertically → rotate to horizontal
            model.rotation.z = Math.PI / 2
          }
          model.updateMatrixWorld(true)
          box  = new THREE.Box3().setFromObject(model)
          size = box.getSize(new THREE.Vector3())

          // Centre at world origin
          const center = box.getCenter(new THREE.Vector3())
          model.position.sub(center)

          // ── Camera fit ────────────────────────────────────────────────────
          const aspect = renderer.domElement.clientWidth / (renderer.domElement.clientHeight || 1)
          const maxDim = Math.max(size.x, size.y, size.z)
          const dist   = (maxDim / 2) / Math.tan(D(45) / 2) * 1.0
          camera.position.set(0, 0, dist)
          camera.near = dist * 0.01; camera.far = dist * 20
          camera.updateProjectionMatrix()
          controls.target.set(0, 0, 0); controls.update()

          // ── Collect + prep meshes ─────────────────────────────────────────
          s.blades = []; s.wraps = []; s.sayas = []; s.allMeshes = []

          // Log all mesh + material names so we can map them correctly
          const allNames = []
          model.traverse(obj => {
            if (!obj.isMesh) return
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
            allNames.push(`node:"${obj.name}" mats:[${mats.map(m=>m.name).join(', ')}]`)
          })
          console.log('[ConfiguratorViewer] meshes in', path, '\n', allNames.join('\n'))

          model.traverse(obj => {
            if (!obj.isMesh) return

            const cloneMat = (m) => {
              const c = m.clone()
              c.transparent = true
              c.opacity     = 1     // visible immediately on load
              // Lift flat/lambert materials so they respond to env map lighting
              if (c.metalness !== undefined && c.metalness < 0.2) c.metalness = 0.2
              if (c.roughness !== undefined && c.roughness > 0.9)  c.roughness = 0.8
              // Blade meshes get full mirror-steel treatment
              if (roles.blade.includes(obj.name) || roles.blade.includes(m.name)) {
                c.metalness = 0.95; c.roughness = 0.08
              }
              c.envMapIntensity = 1.2
              c.needsUpdate = true
              return c
            }
            obj.material = Array.isArray(obj.material)
              ? obj.material.map(cloneMat) : cloneMat(obj.material)

            s.allMeshes.push(obj)

            // Match by node name OR material name (GLTFLoader may use either)
            const matNames = Array.isArray(obj.material)
              ? obj.material.map(m => m.name)
              : [obj.material?.name]
            const inRole = (list) =>
              list.includes(obj.name) || matNames.some(n => list.includes(n))

            if      (inRole(roles.blade)) s.blades.push(obj)
            else if (inRole(roles.wrap))  s.wraps.push(obj)
            else if (inRole(roles.saya))  s.sayas.push(obj)
            else if (roles.blade.length === 0) s.blades.push(obj) // fallback
          })

          sceneModel   = model
          scene.add(model)

          // Apply latest config materials, show immediately
          applyMaterials(s.config)
          s.fadeVal    = 1
          s.fadeTarget = 1
          s.isLoading  = false

          // Re-sync size after model load in case canvas was 0×0 at mount time
          syncSize()
        },
        undefined,
        (err) => { console.error('[ConfiguratorViewer]', err); s.isLoading = false }
      )
    }
    loadModelRef.current = loadModel

    // Initial load with defaults
    s.config = {
      blade: { id: 'mirror' }, guard: { id: 'marugata' },
      wrap:  { id: 'black'  }, saya:  { id: 'black-lacquer' },
    }
    loadModel(GUARD_TO_MODEL.marugata)

    // ── Stand loading ─────────────────────────────────────────────────────────
    let standModel = null

    function loadStand(standId) {
      // Remove existing stand
      if (standModel) { scene.remove(standModel); standModel = null }
      if (!standId || standId === 'none') return

      const path = STAND_TO_MODEL[standId]
      if (!path) return

      new GLTFLoader().load(path, (gltf) => {
        const m = gltf.scene

        // Auto-scale & center stand relative to sword
        m.updateMatrixWorld(true)
        const box  = new THREE.Box3().setFromObject(m)
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z)

        // Get sword bounding box to position stand underneath
        const swordBox = sceneModel
          ? new THREE.Box3().setFromObject(sceneModel)
          : new THREE.Box3().set(new THREE.Vector3(-1,-1,-1), new THREE.Vector3(1,1,1))
        const swordSize   = swordBox.getSize(new THREE.Vector3())
        const targetWidth = Math.max(swordSize.x, swordSize.z) * 0.8

        // Scale stand to fit sword width
        const scale = targetWidth / maxDim
        m.scale.setScalar(scale)
        m.updateMatrixWorld(true)

        // Align stand: centre horizontally, top edge flush with sword bottom
        const scaledBox = new THREE.Box3().setFromObject(m)
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3())
        m.position.x = -scaledCenter.x                        // centre X
        m.position.z = -scaledCenter.z                        // centre Z
        m.position.y = swordBox.min.y - scaledBox.max.y + swordSize.y * 1.5  // nudge up

        // Clone + prep materials
        m.traverse(obj => {
          if (!obj.isMesh) return
          const cloneMat = (mat) => {
            const c = mat.clone()
            c.transparent    = false
            c.envMapIntensity = 1.0
            if (c.metalness !== undefined && c.metalness < 0.2) c.metalness = 0.2
            c.needsUpdate    = true
            return c
          }
          obj.material = Array.isArray(obj.material)
            ? obj.material.map(cloneMat) : cloneMat(obj.material)
        })

        standModel = m
        scene.add(standModel)
      })
    }

    // Expose to the stand useEffect
    liveRef.current.loadStand = loadStand

    // ── Re-sync canvas size whenever section enters view ─────────────────────
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) syncSize()
    }, { threshold: 0 })
    io.observe(mount)

    // ── Render loop — always running (scene is lightweight) ───────────────────
    let raf
    function animate() {
      raf = requestAnimationFrame(animate)

      // Shine lights — slow orbit
      const t = clock.getElapsedTime()
      shineA.position.set( Math.sin(t * 0.20) * 0.6,  Math.sin(t * 0.15) * 1.2,  1.2)
      shineB.position.set(-Math.sin(t * 0.20 + Math.PI) * 0.6, Math.sin(t * 0.12) * 1.0 - 0.6, 1.0)

      controls.update()

      // Fade in / out
      if (Math.abs(s.fadeVal - s.fadeTarget) > 0.005) {
        s.fadeVal += (s.fadeTarget - s.fadeVal) * (s.fadeTarget === 1 ? 0.045 : 0.09)
        for (const mesh of s.allMeshes) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          mats.forEach(m => { m.opacity = s.fadeVal })
        }
      }

      // Trigger queued model swap once fade-out is complete
      if (s.pendingPath && s.fadeVal < 0.04 && !s.isLoading) {
        const path      = s.pendingPath
        s.pendingPath   = null
        loadModel(path)
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resumeTimer)
      io.disconnect()
      renderer.domElement.removeEventListener('pointerdown', pauseRotate)
      ro.disconnect(); controls.dispose(); renderer.dispose()
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
    }
  }, [])

  /* ── Guard change → queue model swap with fade ─────────────────────────── */
  useEffect(() => {
    const path = getModelPath(config.guard?.id, config.stand?.id)
    const s    = liveRef.current
    if (!path || path === s.currentPath) return
    s.config      = config
    s.pendingPath = path
    s.fadeTarget  = 0
  }, [config.guard])

  /* ── Material-only changes (blade / wrap / saya) ───────────────────────── */
  useEffect(() => {
    const s = liveRef.current
    s.config = config
    if (applyMatsRef.current && s.blades.length > 0) {
      applyMatsRef.current(config)
    }
  }, [config.blade, config.wrap, config.saya, config.engraving])

  /* ── Stand change → swap whole model (sword-only vs sword+stand) ────────── */
  useEffect(() => {
    const path = getModelPath(config.guard?.id, config.stand?.id)
    const s    = liveRef.current
    if (!path || path === s.currentPath) return
    s.config      = config
    s.pendingPath = path
    s.fadeTarget  = 0
  }, [config.stand])

  return (
    <div ref={mountRef} style={{ width: '100%', height: '100%', background: 'transparent' }} />
  )
}
