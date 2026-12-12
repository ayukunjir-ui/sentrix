import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // While developing, any request starting with /api is passed on to the
    // FastAPI backend. This avoids browser cross-origin (CORS) problems.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})