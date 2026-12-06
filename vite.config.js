import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base '/' : requis par BrowserRouter pour charger les assets depuis n'importe quelle route Netlify.
export default defineConfig({
  base: '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
