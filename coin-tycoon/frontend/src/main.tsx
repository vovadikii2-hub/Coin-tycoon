import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

declare global {
  interface Window {
    Telegram?: { WebApp?: {
      ready: () => void
      expand: () => void
      initData?: string
      initDataUnsafe?: { user?: { id?: number; first_name?: string; username?: string }; start_param?: string }
      colorScheme?: string
      themeParams?: Record<string, string>
    }}
  }
}
const tg = window.Telegram?.WebApp
tg?.ready()
tg?.expand()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
)
