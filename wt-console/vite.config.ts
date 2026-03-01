import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
const backendUrl = process.env.VITE_API_BASE_URL ?? 'http://106.75.241.22:8099'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: {
    proxy: {
      '/mgr': { target: backendUrl, changeOrigin: true },
      '/bt': { target: backendUrl, changeOrigin: true },
      '/ws': { target: backendUrl, ws: true },
    },
  },
})
