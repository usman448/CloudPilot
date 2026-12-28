import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  // In development the browser talks to the Vite server, which forwards /api to the backend (same origin = simple cookies).
  server: { proxy: { '/api': { target: 'http://localhost:4000', changeOrigin: false } } },
  build: {
    rollupOptions: {
      output: {
        // Libraries that rarely change get their own files, so the browser can cache them between releases.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
  resolve: {
    // Lets us write `@/components/...` instead of `../../components/...`
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
