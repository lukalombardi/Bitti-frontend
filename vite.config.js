import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { landing } from './scripts/landing.js'

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), landing()],
})
