import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/ryujin.github.io/' : '/',
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei'],
  },
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core':    ['three'],
          'three-fiber':   ['@react-three/fiber', '@react-three/drei'],
          'postprocess':   ['@react-three/postprocessing', 'postprocessing'],
          'animation':     ['gsap', 'framer-motion', 'lenis'],
        },
      },
    },
  },
})
