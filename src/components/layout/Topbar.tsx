import './Topbar.css'

type TopbarProps = {
  eyebrow?: string
  title: string
}

export function Topbar({ eyebrow, title }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
      </div>
    </header>
  )
}
