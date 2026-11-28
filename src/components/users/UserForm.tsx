import { FeedbackMessage } from '../ui/FeedbackMessage'
import { useState, type FormEvent } from 'react'
import type { UserFormValues } from '../../types/user'
import { Button } from '../ui/Button'
import { PasswordField } from '../ui/PasswordField'
import { formatCpf } from '../../utils/formatters'
import './UserForm.css'

type Props = { form: UserFormValues; editing: boolean; saving: boolean; error?: string; fieldErrors?: Record<string, string>; onChange: (field: keyof UserFormValues, value: string) => void; onSubmit: (e: FormEvent<HTMLFormElement>) => void }
export function UserForm({ form, editing, saving, error, fieldErrors = {}, onChange, onSubmit }: Props) {
  const [localErrors, setErrors] = useState<Partial<Record<keyof UserFormValues, string>>>({})
  const errors = { ...fieldErrors, ...Object.fromEntries(Object.entries(localErrors).filter(([, message]) => Boolean(message))) }
  function submit(event: FormEvent<HTMLFormElement>) {
    const next = {
      name: !form.name.trim() ? 'Informe o nome.' : undefined,
      email: !form.email.trim() ? 'Informe o e-mail.' : !/^\S+@\S+\.\S+$/.test(form.email) ? 'Informe um e-mail válido.' : undefined,
      cpf: form.cpf.length !== 11 ? 'Informe um CPF com 11 dígitos.' : undefined,
      password: !editing && !form.password ? 'Informe a senha.' : form.password && form.password.length < 8 ? 'A senha deve ter pelo menos 8 caracteres.' : undefined,
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) { event.preventDefault(); return }
    onSubmit(event)
  }
  const change = (field: keyof UserFormValues, value: string) => { setErrors((current) => ({ ...current, [field]: undefined })); onChange(field, value) }
  return <form className="user-form" noValidate onSubmit={submit}>
    {error && <FeedbackMessage type="error" message={error} />}
    <label><span className="field-label">Nome <span className="required-mark">*</span></span><input required maxLength={150} value={form.name} aria-invalid={Boolean(errors.name)} onChange={(e) => change('name', e.target.value)} />{errors.name && <span className="field-error">{errors.name}</span>}</label>
    <label><span className="field-label">E-mail <span className="required-mark">*</span></span><input required type="email" value={form.email} aria-invalid={Boolean(errors.email)} onChange={(e) => change('email', e.target.value)} />{errors.email && <span className="field-error">{errors.email}</span>}</label>
    <label><span className="field-label">CPF <span className="required-mark">*</span></span><input required inputMode="numeric" maxLength={14} value={formatCpf(form.cpf)} aria-invalid={Boolean(errors.cpf)} onChange={(e) => change('cpf', e.target.value.replace(/\D/g, '').slice(0, 11))} />{errors.cpf && <span className="field-error">{errors.cpf}</span>}</label>
    <label><span className="field-label">Perfil <span className="required-mark">*</span></span><select required value={form.role} aria-invalid={Boolean(errors.role)} onChange={(e) => change('role', e.target.value)}><option value="COLABORADOR">Colaborador</option><option value="ADMINISTRADOR">Administrador</option></select>{errors.role && <span className="field-error">{errors.role}</span>}</label>
    <label><span className="field-label">Senha {!editing && <span className="required-mark">*</span>} {editing && <small>(deixe em branco para manter)</small>}</span><PasswordField required={!editing} minLength={editing && !form.password ? undefined : 8} autoComplete="new-password" value={form.password} aria-invalid={Boolean(errors.password)} onChange={(e) => change('password', e.target.value)} />{errors.password && <span className="field-error" role="alert">{errors.password}</span>}</label>
    <Button variant="primary" type="submit" disabled={saving}>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar usuário'}</Button>
  </form>
}
