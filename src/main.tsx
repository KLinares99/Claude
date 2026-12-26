import React from 'react'
import ReactDOM from 'react-dom/client'
import ModeShell from './ModeShell'
import './index.css'
import { applyModeChrome, loadAppMode } from './lib/appMode'
import { getData } from './lib/storage'
import { applyAccent } from './lib/theme'

// Paint the accent before first render so there's no color flash.
applyAccent(getData().settings.accent)
applyModeChrome(loadAppMode())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ModeShell />
  </React.StrictMode>
)

// Register the PWA service worker (offline + installable).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => {/* offline support unavailable — app still works */})
  })
}
