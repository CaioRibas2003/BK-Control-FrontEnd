import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import type { AppView } from '../../types/navigation'
import type { Session } from '../../types/auth'
import './AppShell.css'

type AppShellProps = {
  activeView: AppView
  children: ReactNode
  title: string
  eyebrow?: string
  onNavigate: (view: AppView) => void
  session: Session
  onLogout: () => void
}

export function AppShell({
  activeView,
  children,
  eyebrow,
  title,
  onNavigate,
  session,
  onLogout,
}: AppShellProps) {
  function handleNavigate(view: AppView) {
    onNavigate(view)
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        session={session}
        onLogout={onLogout}
      />

      <main className="workspace">
        <Topbar eyebrow={eyebrow} title={title} />
        {children}
      </main>
    </div>
  )
}
