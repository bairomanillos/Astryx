import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme } from '@astryxdesign/core/theme'
import { viewportTheme } from './theme/viewport.js'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={viewportTheme} mode="system">
      <App />
    </Theme>
  </StrictMode>,
)
