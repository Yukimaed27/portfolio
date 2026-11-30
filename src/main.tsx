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

// Una sola página: cualquier otra ruta (o una URL manipulada) muestra el 404 del dragón dormido.
const isHome = ['/', '/index.html'].includes(location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isHome ? <App /> : <NotFound />}
  </StrictMode>,
)
