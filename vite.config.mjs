import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
          if (/node_modules\/leaflet\//.test(id)) return 'leaflet'
          if (/node_modules\/three\//.test(id)) return 'three'
        },
      },
    },
  },
})
