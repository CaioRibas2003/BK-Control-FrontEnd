import { useState, type FormEvent } from 'react'
import { KeyRound, LogOut } from 'lucide-react'
import bkLogo from '../assets/bk-logo.png'
import { Button } from '../components/ui/Button'
import { PasswordField } from '../components/ui/PasswordField'
import { changeFirstAccessPassword } from '../services/authService'
import type { Session } from '../types/auth'
import './FirstAccessPage.css'

type Props = {
  onComplete: (session: Session) => void
  onLogout: () => void
}

export function FirstAccessPage({ onComplete, onLogout }: Props) {
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')

    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(novaSenha)) {
      setError('A senha deve ter pelo menos 8 caracteres, com letras e números.')
      return
    }
    if (novaSenha !== confirmacao) {
      setError('As senhas informadas não coincidem.')
      return
    }

    setLoading(true)
    try {
      onComplete(await changeFirstAccessPassword({ newPassword: novaSenha }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível alterar a senha.')
    } finally {
      setLoading(false)
    }
  }

  return <main className="first-access-page"><section className="first-access-card">
    <img src={bkLogo} alt="BK Control" />
    <div>
      <p className="eyebrow">Primeiro acesso</p>
      <h1>Crie sua nova senha</h1>
      <p>A senha temporária foi criada pelo administrador. Para continuar, escolha uma senha pessoal.</p>
    </div>
    <form noValidate onSubmit={submit}>
      <label>
        <span className="field-label">Nova senha <span className="required-mark">*</span></span>
        <PasswordField required minLength={8} autoComplete="new-password" value={novaSenha} aria-invalid={Boolean(error)} onChange={(event) => { setNovaSenha(event.target.value); setError('') }} />
      </label>
      <label>
        <span className="field-label">Confirme a nova senha <span className="required-mark">*</span></span>
        <PasswordField required minLength={8} autoComplete="new-password" value={confirmacao} aria-invalid={Boolean(error)} onChange={(event) => { setConfirmacao(event.target.value); setError('') }} />
      </label>
      {error && <span className="field-error" role="alert">{error}</span>}
      <Button type="submit" variant="primary" disabled={loading}><KeyRound size={18} /> {loading ? 'Alterando...' : 'Alterar senha'}</Button>
      <Button type="button" variant="secondary" disabled={loading} onClick={onLogout}><LogOut size={18} /> Sair</Button>
    </form>
  </section></main>
}
