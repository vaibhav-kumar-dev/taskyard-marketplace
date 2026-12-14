import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Built into /docs so GitHub Pages can serve it from the main branch.
export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'docs',
    assetsDir: 'assets',
    emptyOutDir: true
  }
})
