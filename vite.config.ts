import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Los mismos encabezados de seguridad que vercel.json, para probar el CSP con `pnpm preview`.
const headers = Object.fromEntries(
  (JSON.parse(readFileSync('./vercel.json', 'utf8')).headers[0].headers as { key: string; value: string }[]).map((h) => [h.key, h.value]),
)

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Sin assets en línea (data:): permite un CSP estricto, con font-src 'self'.
  build: { assetsInlineLimit: 0 },
  preview: { headers },
})
