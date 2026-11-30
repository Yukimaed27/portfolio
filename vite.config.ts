import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Los mismos encabezados de seguridad que vercel.json, para probar el CSP con `pnpm preview`.
const headers = Object.fromEntries(
  (JSON.parse(readFileSync('./vercel.json', 'utf8')).headers[0].headers as { key: string; value: string }[]).map((h) => [h.key, h.value]),
)

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Los hosts estáticos (Vercel, Netlify) sirven /404.html con estado 404 para rutas desconocidas; la app lo pinta como el dragón dormido.
    { name: 'copy-404', apply: 'build', closeBundle() { copyFileSync('dist/index.html', 'dist/404.html') } },
  ],
  // Sin assets en línea (data:): permite un CSP estricto, con font-src 'self'.
  build: { assetsInlineLimit: 0 },
  preview: { headers },
})
