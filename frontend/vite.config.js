import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The browser calls /api on the same address as the website; Vite forwards it to Spring Boot on 8081.
// This is what lets one public link (e.g. a Cloudflare tunnel for a demo) serve both the app and the API.
const api = { '/api': { target: process.env.API_TARGET || 'http://localhost:8081', changeOrigin: true } }
// Vite refuses requests for unknown host names; allow Cloudflare quick tunnels.
const allowedHosts = ['.trycloudflare.com']

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 5173, proxy: api, allowedHosts },
  preview: { host: true, port: 4173, proxy: api, allowedHosts },
})
