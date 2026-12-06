import { defineConfig } from 'vite'
export default defineConfig({
  base:'./',
  // Vite development uses inline HMR styles and WebSockets. The built HTML retains the production policy.
  plugins:[{
    name:'dev-only-csp-compatibility',
    apply:'serve',
    transformIndexHtml:html=>html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,''),
  }],
  optimizeDeps:{include:['three']},
  build:{chunkSizeWarningLimit:580},
})
