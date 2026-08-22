import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Fuel } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Button, Input, Label, Card } from '../components/UI'
import { alertSuccess, alertError, successToast } from '../lib/alert'

export default function Login() {
  const { login, registerUser } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ nama: '', username: '', password: '' })

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    if (mode === 'login') {
      const res = login(form.username, form.password)
      setLoading(false)
      if (!res.ok) {
        await alertError('Login gagal', res.message)
        return
      }
      await successToast(`Selamat datang kembali, ${form.username}!`)
      navigate('/')
    } else {
      if (!form.nama || !form.username || !form.password) {
        setLoading(false)
        await alertError('Data belum lengkap', 'Semua kolom wajib diisi.')
        return
      }
      const res = registerUser(form.nama, form.username, form.password)
      if (!res.ok) {
        setLoading(false)
        await alertError('Gagal mendaftar', res.message)
        return
      }
      const loginRes = login(form.username, form.password)
      setLoading(false)
      if (loginRes.ok) {
        await alertSuccess('Akun berhasil dibuat', `Selamat datang, ${form.nama}!`)
        navigate('/')
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-base-50 via-white to-brand-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-sm shadow-brand-500/30">
            <Fuel size={22} />
          </div>
          <h1 className="font-display text-xl font-semibold text-base-900">Fleet Monitor</h1>
          <p className="mt-1 text-sm text-base-800/60">Monitoring solar, maintenance & sparepart per unit alat</p>
        </div>

        <Card className="p-5">
          <form onSubmit={submit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <Label>Nama lengkap</Label>
                <Input name="nama" value={form.nama} onChange={onChange} placeholder="Nama sesuai identitas" />
              </div>
            )}
            <div>
              <Label>Username</Label>
              <Input name="username" value={form.username} onChange={onChange} placeholder="username" autoComplete="username" />
            </div>
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="••••••••"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & Masuk'}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-base-800/60">
            {mode === 'login' ? (
              <>Belum punya akun?{' '}
                <button className="font-medium text-brand-600 hover:underline" onClick={() => setMode('register')}>
                  Daftar
                </button>
              </>
            ) : (
              <>Sudah punya akun?{' '}
                <button className="font-medium text-brand-600 hover:underline" onClick={() => setMode('login')}>
                  Masuk
                </button>
              </>
            )}
          </p>
        </Card>

        {mode === 'login' && (
          <p className="mt-4 text-center text-xs text-base-800/40">
            Akun contoh: <span className="kode-chip">admin</span> / <span className="kode-chip">admin123</span>
          </p>
        )}
      </div>
    </div>
  )
}
