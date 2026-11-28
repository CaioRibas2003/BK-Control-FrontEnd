export function toCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0)
}

export function formatCpf(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  return digits.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2')
}

export function parseBrazilianDecimal(value: string) {
  return Number(value.replace(/\./g, '').replace(',', '.'))
}

export function formatDecimalInput(value: string | number) {
  if (value === '') return ''
  return String(value).replace('.', ',')
}
