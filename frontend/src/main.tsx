import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { startMockApi } from '@/api/mock/browser'
import { Providers } from '@/app/Providers'
import App from '@/App'
import './index.css'

async function bootstrap() {
  // Mock API aktif default untuk UAT (dev & deploy statis). Set VITE_USE_MOCK=false saat backend live.
  if (import.meta.env.VITE_USE_MOCK !== 'false') {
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
