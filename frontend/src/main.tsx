import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { startMockApi } from '@/api/mock/browser'
import { Providers } from '@/app/Providers'
import App from '@/App'
import './index.css'

async function bootstrap() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== 'false') {
    await startMockApi()
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Providers>
        <App />
      </Providers>
    </StrictMode>,
  )
}

void bootstrap()
