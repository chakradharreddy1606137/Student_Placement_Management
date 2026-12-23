import './utils/storage'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import './index.css'
import './station.css'
import './portals.css'
import App from './App.jsx'
import { checkServer, getActiveApiUrl } from './utils/axiosInstance'

if (getActiveApiUrl()) checkServer()

// All tabs share one login, so follow a login or logout made in another tab
window.addEventListener('storage', (e) => {
  if (e.key === 'user') window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
