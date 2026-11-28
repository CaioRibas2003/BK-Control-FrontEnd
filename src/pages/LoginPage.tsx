import { useState, type FormEvent } from 'react'
import { LogIn } from 'lucide-react'
import bkLogo from '../assets/bk-logo.png'
import { Button } from '../components/ui/Button'
import { PasswordField } from '../components/ui/PasswordField'
import { login } from '../services/authService'
import type { Session } from '../types/auth'
import './LoginPage.css'

export function LoginPage({ onLogin }: { onLogin: (session: Session) => void }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  async function submit(event: FormEvent) {
    event.preventDefault()
    const errors = { email: !email.trim() ? 'Informe o e-mail.' : !/^\S+@\S+\.\S+$/.test(email) ? 'Informe um e-mail válido.' : undefined, password: !password ? 'Informe a senha.' : undefined }
    setFieldErrors(errors)
    if (errors.email || errors.password) return
    setLoading(true); setError('')
    try { onLogin(await login({ email: email.trim(), password })) }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível entrar.') }
    finally { setLoading(false) }
  }
  return <main className="login-page"><section className="login-card">
    <img src={bkLogo} alt="BK Control" />
    <div><p className="eyebrow">Bread King Londrina</p><h1>Bem-vindo ao BK Control</h1><p>Acesse o painel para gerenciar produtos e sua equipe.</p></div>
    <form noValidate onSubmit={submit}>
      <label><span className="field-label">E-mail <span className="required-mark">*</span></span><input required type="email" autoComplete="email" value={email} aria-invalid={Boolean(fieldErrors.email)} onChange={(e) => { setEmail(e.target.value); setFieldErrors((current) => ({ ...current, email: undefined })) }} />{fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}</label>
      <label><span className="field-label">Senha <span className="required-mark">*</span></span><PasswordField required autoComplete="current-password" value={password} aria-invalid={Boolean(error || fieldErrors.password)} onChange={(e) => { setPassword(e.target.value); setError(''); setFieldErrors((current) => ({ ...current, password: undefined })) }} />{(fieldErrors.password || error) && <span className="field-error" role="alert">{fieldErrors.password || error}</span>}</label>
      <Button type="submit" variant="primary" disabled={loading}><LogIn size={18} /> {loading ? 'Entrando...' : 'Entrar'}</Button>
    </form>
  </section></main>
}
