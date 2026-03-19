/**
 * KatanaViewer.jsx
 * Loads katana_with_sheath1.glb
 * Exposes setActivePart() via forwardRef so parent can drive it directly from ScrollTrigger.
 */
import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader }               from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls }            from 'three/examples/jsm/controls/OrbitControls.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'

const D = THREE.MathUtils.degToRad

const ZOOM_FACTOR  = 0.18
const LERP_CAM     = 0.04
const LERP_OPACITY = 0.08

const PART_MESHES = {
  ha:      ['Object_4', 'Object_14', 'Object_24'],
  kissaki: ['Object_4'],
  tsuba:   ['Object_10', 'Object_20'],
  tsuka:   ['Object_6',  'Object_8',  'Object_22'],
  saya:    ['Object_12', 'Object_16', 'Object_18', 'Object_26'],
}

const EMISSIVE_ON  = new THREE.Color(0x6b0f0f)
const EMISSIVE_OFF = new THREE.Color(0x000000)

function applyPart(s, part) {
  s.activePart = part
  if (!s.loaded) return
  const highlighted = part ? (PART_MESHES[part] ?? []) : []
  for (const [name, mesh] of Object.entries(s.meshMap)) {
    const isHit = highlighted.includes(name)
    s.tgtOpacity[name] = highlighted.length === 0 || isHit ? 1 : 0.08
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    mats.forEach(m => {
      if (m.emissive) m.emissive.copy(isHit && highlighted.length > 0 ? EMISSIVE_ON : EMISSIVE_OFF)
    })
  }
}

const KatanaViewer = forwardRef(function KatanaViewer(_, ref) {
  const mountRef = useRef(null)
  const liveRef  = useRef({
    meshMap:    {},
    curOpacity: {},
    tgtOpacity: {},
    loaded:     false,
    activePart: null,
    defaultDist:   6,
    desiredTarget: new THREE.Vector3(),
    desiredDist:   6,
  })

  // Expose setActivePart directly — called from ScrollTrigger without React re-render
  useImperativeHandle(ref, () => ({
    setActivePart(part) { applyPart(liveRef.current, part) },
  }))

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    RectAreaLightUniformsLib.init()

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace    = THREE.SRGBColorSpace
    renderer.toneMapping         = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 2.2
    mount.appendChild(renderer.domElement)

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 200)
    camera.position.set(0, 0, 6)

    const rectLight = new THREE.RectAreaLight(0xfff8f0, 8, 5, 2.5)
    rectLight.position.set(0, 2.5, 2); rectLight.lookAt(0, 0, 0); scene.add(rectLight)

    const rectLight2 = new THREE.RectAreaLight(0xdce8ff, 4, 6, 1.2)
    rectLight2.position.set(0, 0.2, 2.5); rectLight2.lookAt(0, 0, 0); scene.add(rectLight2)

    const dirLight = new THREE.DirectionalLight(0xfff5e0, 2.5)
    dirLight.position.set(3, 4, 1.5); scene.add(dirLight)

    const rimLight = new THREE.DirectionalLight(0x8ab4d4, 1.6)
    rimLight.position.set(-1, -1.5, -3); scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xc8a96e, 1.2)
    fillLight.position.set(0, -3, 1); scene.add(fillLight)

    scene.add(new THREE.HemisphereLight(0x8899bb, 0x222233, 1.8))

    const shineA = new THREE.PointLight(0xffffff, 4, 3.5, 2)
    const shineB = new THREE.PointLight(0xd0e8ff, 2.5, 2.8, 2)
    scene.add(shineA, shineB)

    const clock = new THREE.Clock()

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan       = false
    controls.enableDamping   = true
    controls.dampingFactor   = 0.05
    controls.autoRotate      = true
    controls.autoRotateSpeed = 0.4
    controls.minPolarAngle   = Math.PI / 2 - D(25)
    controls.maxPolarAngle   = Math.PI / 2 + D(25)

    let resumeTimer = null
    const pauseRotate = () => {
      controls.autoRotate = false
      clearTimeout(resumeTimer)
      resumeTimer = setTimeout(() => { controls.autoRotate = true }, 3000)
    }
    renderer.domElement.addEventListener('pointerdown', pauseRotate)

    function syncSize() {
      const w = mount.clientWidth, h = mount.clientHeight || 1
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(syncSize)
    ro.observe(mount); syncSize()

    const s = liveRef.current
    new GLTFLoader().load('/katana_with_sheath1.glb', (gltf) => {
      const model = gltf.scene
      model.rotation.set(Math.PI / 2, 0, Math.PI / 2)
      model.updateMatrixWorld(true)

      const box    = new THREE.Box3().setFromObject(model)
      const center = box.getCenter(new THREE.Vector3())
      const size   = box.getSize(new THREE.Vector3())
      model.position.sub(center)

      const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight || 1
      const hFovR = 2 * Math.atan(Math.tan(D(45) / 2) * (w / h || 16 / 9))
      const dist  = (size.x / 2) / Math.tan(hFovR / 2) * 8.0

      camera.position.set(0, 0, dist)
      camera.near = dist * 0.01; camera.far = dist * 20
      camera.updateProjectionMatrix(); controls.update()

      s.defaultDist = dist; s.desiredDist = dist
      s.desiredTarget.set(0, 0, 0)

      model.traverse((obj) => {
        if (!obj.isMesh) return
        const cloneMat = (m) => { const c = m.clone(); c.transparent = true; c.opacity = 1; c.needsUpdate = true; return c }
        obj.material = Array.isArray(obj.material) ? obj.material.map(cloneMat) : cloneMat(obj.material)
        s.meshMap[obj.name]    = obj
        s.curOpacity[obj.name] = 1
        s.tgtOpacity[obj.name] = 1
      })

      scene.add(model)
      s.loaded = true

      // Re-apply any pending part
      if (s.activePart) applyPart(s, s.activePart)
    }, undefined, (err) => console.error('[KatanaViewer] load error:', err))

    let paused = true
    const io = new IntersectionObserver(([e]) => { paused = !e.isIntersecting }, { threshold: 0 })
    io.observe(mount)

    const tmpPos = new THREE.Vector3(), tmpOffset = new THREE.Vector3()
    let raf

    function animate() {
      raf = requestAnimationFrame(animate)
      if (paused) return

      const t = clock.getElapsedTime(), sp = 0.18, rx = 1.6, ry = 0.22, rz = 1.1
      shineA.position.set( Math.sin(t * sp) * rx,         Math.sin(t * sp * 1.3) * ry + 0.15, rz)
      shineB.position.set(-Math.sin(t * sp + Math.PI) * rx, Math.sin(t * sp * 0.9) * ry - 0.1, rz + 0.3)

      if (s.loaded) {
        // Opacity lerp
        for (const [name, mesh] of Object.entries(s.meshMap)) {
          const tgt = s.tgtOpacity[name] ?? 1, cur = s.curOpacity[name] ?? 1
          const next = cur + (tgt - cur) * LERP_OPACITY
          s.curOpacity[name] = next
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          mats.forEach(m => { m.opacity = next })
        }

        // Compute desired target + distance
        const active = s.activePart
        if (active && PART_MESHES[active]) {
          tmpPos.set(0, 0, 0); let count = 0
          for (const name of PART_MESHES[active]) {
            const mesh = s.meshMap[name]
            if (mesh) { mesh.getWorldPosition(tmpOffset); tmpPos.add(tmpOffset); count++ }
          }
          if (count > 0) tmpPos.divideScalar(count)
          s.desiredTarget.copy(tmpPos)
          // Pull target down for handle so it's more visible in viewport
          if (active === 'tsuka') s.desiredTarget.y -= 1.5
          s.desiredDist = s.defaultDist * ZOOM_FACTOR
        } else {
          s.desiredTarget.set(0, 0, 0)
          s.desiredDist = s.defaultDist
        }

        // 1. Lerp orbit target → centers the active part in the viewport
        controls.target.lerp(s.desiredTarget, LERP_CAM)
      }

      // 2. Let OrbitControls apply rotation / damping (it looks at controls.target)
      controls.update()

      if (s.loaded) {
        // 3. Adjust zoom distance along the current camera direction (after controls.update)
        tmpOffset.subVectors(camera.position, controls.target)
        const curDist = tmpOffset.length()
        if (curDist > 0.0001) {
          const newDist = THREE.MathUtils.lerp(curDist, s.desiredDist, LERP_CAM)
          camera.position.copy(controls.target).addScaledVector(tmpOffset.normalize(), newDist)
        }
      }

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(raf); clearTimeout(resumeTimer)
      io.disconnect(); renderer.domElement.removeEventListener('pointerdown', pauseRotate)
      ro.disconnect(); controls.dispose(); renderer.dispose()
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} style={{ width: '100%', height: '100%', background: 'transparent' }} />
})

export default KatanaViewer
