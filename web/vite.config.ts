import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The analysis runs in the page; the share server is the only backend. In
// development it runs on 8810 and Vite proxies /api to it; the hosted build
// calls it on Render (VITE_CARDINAL_API).
export default defineConfig({
  plugins: [react()],
  server: { port: 5200, watch: { ignored: ['!**/core/src/**'] }, fs: { allow: ['..'] }, proxy: { '/api': { target: 'http://127.0.0.1:8810', changeOrigin: true } } },
  build: { outDir: 'dist', emptyOutDir: true, sourcemap: false },
  test: { environment: 'node', include: ['test/**/*.test.ts'] },
})
