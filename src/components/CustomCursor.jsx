import { useEffect } from 'react'
import { useMotionValue, useSpring, motion } from 'framer-motion'

export default function CustomCursor() {
  // Position motion values — ring uses spring, dot is instant
  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)
  const dotX   = useMotionValue(-100)
  const dotY   = useMotionValue(-100)

  // Ring lags behind with spring physics — stiffness:100, damping:20
  const ringX = useSpring(mouseX, { stiffness: 100, damping: 20, mass: 0.5 })
  const ringY = useSpring(mouseY, { stiffness: 100, damping: 20, mass: 0.5 })

  // Scale/opacity as motion values — avoids direct .style conflicts with Framer
  const ringScale   = useMotionValue(1)
  const ringOpacity = useMotionValue(0.3)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return

    const onMove = (e) => {
      // Offset by half the element size so the cursor centres on the pointer
      mouseX.set(e.clientX - 20)
      mouseY.set(e.clientY - 20)
      dotX.set(e.clientX - 3)
      dotY.set(e.clientY - 3)
    }

    const onEnter = () => {
      ringScale.set(1.8)
      ringOpacity.set(0.6)
    }
    const onLeave = () => {
      ringScale.set(1)
      ringOpacity.set(0.3)
    }

    window.addEventListener('mousemove', onMove, { passive: true })

    const interactives = document.querySelectorAll('a, button, [data-cursor]')
    interactives.forEach(el => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })

    return () => {
      window.removeEventListener('mousemove', onMove)
      interactives.forEach(el => {
        el.removeEventListener('mouseenter', onEnter)
        el.removeEventListener('mouseleave', onLeave)
      })
    }
  }, [mouseX, mouseY, dotX, dotY, ringScale, ringOpacity])

  return (
    <>
      {/* Outer ring — spring position + motion-value scale/opacity, no conflicts */}
      <motion.div
        style={{
          position: 'fixed',
          width: '40px',
          height: '40px',
          border: '1px solid rgba(242,238,232,0.4)',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9998,
          top: 0,
          left: 0,
          mixBlendMode: 'difference',
          x: ringX,
          y: ringY,
          scale: ringScale,
          opacity: ringOpacity,
        }}
      />
      {/* Inner dot — instant follow, no spring */}
      <motion.div
        style={{
          position: 'fixed',
          width: '6px',
          height: '6px',
          background: '#f2eee8',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9999,
          top: 0,
          left: 0,
          mixBlendMode: 'difference',
          x: dotX,
          y: dotY,
        }}
      />
    </>
  )
}
