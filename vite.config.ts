import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// VITE_BASE_PATH is set by the GitHub Pages workflow (the site is served from /Fiore-App/).
export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  build: {
    // NFR-10: explicit compatibility targets for Chrome, Edge, Firefox, and Safari (desktop & iOS)
    target: ['es2022', 'chrome107', 'edge107', 'firefox104', 'safari16'],
    cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari16'],
  },
})
