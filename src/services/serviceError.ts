import axios from 'axios'

export function getServiceFieldErrors(error: unknown): Record<string, string> {
  const cause = error instanceof Error && error.cause ? error.cause : error
  if (!axios.isAxiosError(cause)) return {}
  const data = cause.response?.data
  if (data?.errors && typeof data.errors === 'object') {
    return Object.fromEntries(Object.entries(data.errors)
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
  }
  const message = data?.message
  if (typeof message !== 'string') return {}
  const fields: Record<string, string> = {
    'Codigo de barras ja cadastrado': 'barcode',
    'Email ja cadastrado': 'email',
    'CPF ja cadastrado': 'cpf',
    'CPF invalido': 'cpf',
  }
  const field = fields[message]
  return field ? { [field]: message } : {}
}

const fieldLabels: Record<string, string> = {
  barcode: 'Código de barras',
  cpf: 'CPF',
  email: 'E-mail',
  name: 'Nome',
  password: 'Senha',
  price: 'Preço',
  role: 'Perfil',
}

export function getServiceError(error: unknown) {
  if (!axios.isAxiosError(error)) return 'Erro inesperado ao comunicar com o servidor.'
  const data = error.response?.data

  if (data?.errors && typeof data.errors === 'object') {
    const validationMessages = Object.entries(data.errors)
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
      .map(([field, message]) => `${fieldLabels[field] ?? field}: ${message}`)

    if (validationMessages.length > 0) {
      return `Corrija os dados informados: ${validationMessages.join(' • ')}`
    }
  }

  if (typeof data?.message === 'string') return data.message
  if (error.response?.status === 401) return 'Sessão expirada. Entre novamente.'
  if (error.response?.status === 403) return 'Você não tem permissão para esta operação.'
  return 'Não foi possível concluir a operação.'
}
