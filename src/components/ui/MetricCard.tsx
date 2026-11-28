import './MetricCard.css'

type MetricCardProps = {
  compact?: boolean
  label: string
  value: string | number
}

export function MetricCard({ compact = false, label, value }: MetricCardProps) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong className={compact ? 'metric-card__value--compact' : undefined}>{value}</strong>
    </article>
  )
}
