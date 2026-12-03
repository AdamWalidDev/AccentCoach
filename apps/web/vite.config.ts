import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/antiforgery-token': 'https://localhost:7269',
      '/recordings': 'https://localhost:7269',
    },
  },
})
