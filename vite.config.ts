import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { painted } from './scripts/painted.mjs'

// https://vite.dev/config/
export default defineConfig({
  build: {
    rollupOptions: { input: ['index.html', 'bookshelf.html'] },
    // The drawings stay files of their own, so the code doesn't have to wait for them
    assetsInlineLimit: (file) => (file.includes('/painted/') ? false : undefined),
  },
  plugins: [react(), tailwindcss(), painted()],
  // Works at zhihangyang.me and at zyang310.github.io/zhihangyang
  base: './',
})
