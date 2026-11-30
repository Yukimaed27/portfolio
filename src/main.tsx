import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/michroma/400.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import './i18n'
import App from './App.tsx'
import NotFound from './components/NotFound.tsx'
import { initPrefs } from './hooks/usePrefs'

initPrefs()

// Una sola página y una sola opción de consulta (`?banner`, sin valor): cualquier otra ruta o cualquier otro parámetro (p. ej. `/?loquesea`) muestra el 404 del dragón dormido.
const ALLOWED_QUERY = new Set(['banner'])
const validUrl = () => {
  if (!['/', '/index.html'].includes(location.pathname)) return false
  for (const [k, v] of new URLSearchParams(location.search)) if (!ALLOWED_QUERY.has(k) || v !== '') return false
  return true
}
const isHome = validUrl()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isHome ? <App /> : <NotFound />}
  </StrictMode>,
)
