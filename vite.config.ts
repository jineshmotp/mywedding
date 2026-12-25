import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative addresses: the same build works at /mywedding/ on GitHub Pages and at any other address.
  base: './',
  plugins: [react()],
  server: { port: 5215, strictPort: true },
  preview: { port: 5215, strictPort: true },
})
