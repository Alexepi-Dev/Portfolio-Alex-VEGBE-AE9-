import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Racine requise par BrowserRouter pour charger les assets depuis toute route SPA.
export default defineConfig({
  base: '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
