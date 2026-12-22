import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { getErrorMessage } from '@/api/client'
import { Button, Card, Field, Input } from '@/components/ui'
import { useToast } from '@/components/ToastProvider'
import { useAuth } from '@/context/AuthContext'
import { DEMO_ACCOUNTS, MOCK_PASSWORD } from '@/api/mock/data'

export function LoginPage() {
  const { login } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [email, setEmail] = useState(DEMO_ACCOUNTS[5].email)
  const [password, setPassword] = useState(MOCK_PASSWORD)
  const [loading, setLoading] = useState(false)

  const doLogin = async (eMail: string, pass: string) => {
    setLoading(true)
    try {
      const user = await login({ email: eMail, password: pass })
      notify(`Selamat datang, ${user.name}`)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      notify(getErrorMessage(err), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-b from-brand-50 to-slate-50 px-4 py-8">
      <div className="mx-auto w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">SIMPOS</h1>
          <p className="text-sm text-slate-600">Manajemen Posyandu & Monitoring Imunisasi</p>
        </div>

        <Card title="Masuk ke akun">
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void doLogin(email, password) }}>
            <Field label="Email" required>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </Field>
            <Field label="Kata sandi" required>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </Field>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memproses…' : 'Masuk'}
            </Button>
          </form>
        </Card>

        <Card title="Akun uji per peran" subtitle="Klik salah satu untuk masuk cepat (mode mock / data dummy)">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                disabled={loading}
                onClick={() => { setEmail(acc.email); void doLogin(acc.email, MOCK_PASSWORD) }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 disabled:opacity-50"
              >
                {acc.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            Kata sandi akun uji: <code className="rounded bg-slate-100 px-1">{MOCK_PASSWORD}</code>. Seluruh data hanya dummy; tidak menggunakan data pasien nyata.
          </p>
        </Card>
      </div>
    </div>
  )
}
