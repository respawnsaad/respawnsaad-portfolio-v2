import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Relative base: works on GitHub Pages subpath (/respawnsaad-portfolio/),
// Vercel/Netlify root, and any static folder without rebuild.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
