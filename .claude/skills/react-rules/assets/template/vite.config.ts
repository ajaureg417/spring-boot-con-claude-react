import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Reenvía las llamadas a /api al backend: el navegador ve un solo origen,
    // así que las cookies de sesión y el token CSRF viajan sin configurar CORS.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
