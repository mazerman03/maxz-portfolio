import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The 3D scene (three.js + react-three-fiber + drei) is one ~1 MB chunk, but it is
    // lazy-loaded by Hero/Contact, so it never blocks the first paint.
    chunkSizeWarningLimit: 1100,
  },
})
