import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const spaRouteFallbackPlugin = () => ({
  name: 'spa-route-fallback',
  closeBundle() {
    const distDir = path.resolve(__dirname, 'dist')
    const indexHtml = path.join(distDir, 'index.html')
    if (!fs.existsSync(indexHtml)) return

    const routes = [
      'manufacturer-details',
      'manufacture-details',
      'manufacturer',
      'lab-reports',
      'authenticity',
      'offers',
      'track-order',
    ]

    for (const route of routes) {
      const routeDir = path.join(distDir, route)
      fs.mkdirSync(routeDir, { recursive: true })
      fs.copyFileSync(indexHtml, path.join(routeDir, 'index.html'))
    }
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), spaRouteFallbackPlugin()],
})
