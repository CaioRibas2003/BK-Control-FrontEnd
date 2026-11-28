import { FeedbackMessage } from '../ui/FeedbackMessage'
import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import type { ProductFormValues } from '../../types/product'
import './ProductForm.css'

type ProductFormProps = {
  form: ProductFormValues
  isEditing: boolean
  isSaving: boolean
  onChange: (field: keyof ProductFormValues, value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  fieldErrors?: Record<string, string>
  error?: string
}

export function ProductForm({
  form,
  isEditing,
  isSaving,
  onChange,
  onSubmit,
  error,
  fieldErrors = {},
}: ProductFormProps) {
  const [localErrors, setErrors] = useState<Partial<Record<keyof ProductFormValues, string>>>({})
  const errors = { ...fieldErrors, ...Object.fromEntries(Object.entries(localErrors).filter(([, message]) => Boolean(message))) }
  function submit(event: FormEvent<HTMLFormElement>) {
    const price = Number(form.price.replace(',', '.'))
    const next = {
      name: !form.name.trim() ? 'Informe o nome.' : undefined,
      barcode: !form.barcode.trim() ? 'Informe o código de barras.' : undefined,
      price: !form.price ? 'Informe o preço.' : price < 0.01 || price > 9999.99 ? 'Informe um preço entre R$ 0,01 e R$ 9.999,99.' : undefined,
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) { event.preventDefault(); return }
    onSubmit(event)
  }
  const change = (field: keyof ProductFormValues, value: string) => { setErrors((current) => ({ ...current, [field]: undefined })); onChange(field, value) }
  function changePrice(value: string) {
    const digits = value.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
    if (digits.length > 6) return
    const padded = digits.padStart(3, '0')
    change('price', digits ? `${padded.slice(0, -2)},${padded.slice(-2)}` : '')
  }
  return (
    <form className="product-form" noValidate onSubmit={submit}>
    {error && <FeedbackMessage type="error" message={error} />}
      <label>
        <span className="field-label">Nome <span className="required-mark">*</span></span>
        <input
          required
          value={form.name}
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => change('name', event.target.value)}
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      <label>
        <span className="field-label">Código de barras <span className="required-mark">*</span></span>
        <input
          required
          value={form.barcode}
          aria-invalid={Boolean(errors.barcode)}
          onChange={(event) => change('barcode', event.target.value)}
        />
        {errors.barcode && <span className="field-error">{errors.barcode}</span>}
      </label>

      <label>
        <span className="field-label">Preço <span className="required-mark">*</span></span>
        <input
          required
          inputMode="numeric"
          pattern="\d{1,4},\d{2}"
          placeholder="0,00"
          value={form.price}
          aria-invalid={Boolean(errors.price)}
          onChange={(event) => changePrice(event.target.value)}
        />
        {errors.price && <span className="field-error" role="alert">{errors.price}</span>}
      </label>

      <Button disabled={isSaving} type="submit" variant="primary">
        {isSaving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Cadastrar'}
      </Button>
    </form>
  )
}
