/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Live data for the infrastructure pages (optional): PROMETHEUS_TARGET=http://prometheus:9090 VITE_PROMETHEUS_URL=/prom npm run dev
const prometheus = process.env.PROMETHEUS_TARGET

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: prometheus ? { proxy: { '/prom': { target: prometheus, changeOrigin: true, rewrite: (p) => p.replace(/^\/prom/, '') } } } : undefined,
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
    testTimeout: 40_000,
  },
})
