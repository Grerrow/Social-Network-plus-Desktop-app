import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Only use relative base for Electron builds in production
  const isElectronBuild = process.env.npm_lifecycle_event?.includes('electron')
  const base = command === 'build' && isElectronBuild ? './' : '/'
  
  console.log(`[VITE] Mode: ${mode}, Command: ${command}, Base: ${base}, Electron: ${isElectronBuild}`)
  
  return {
    plugins: [
      vue(),
      vueDevTools(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    server: {
      port: 5173,
    },
    // Dynamic base path:
    // - Development: always '/' for proper routing
    // - Electron production: './' for file:// protocol  
    // - Web production: '/' for web servers
    base,
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      // Ensure clean builds
      emptyOutDir: true
    }
  }
})
