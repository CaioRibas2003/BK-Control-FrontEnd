import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './PasswordField.css'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>

export function PasswordField(props: Props) {
  const [visible, setVisible] = useState(false)
  return <div className="password-field">
    <input {...props} type={visible ? 'text' : 'password'} />
    <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} title={visible ? 'Ocultar senha' : 'Mostrar senha'}>
      {visible ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
}
