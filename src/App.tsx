import { useState, type ReactNode } from 'react'
import { AppShell } from './components/layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { ReplenishmentsPage } from './pages/ReplenishmentsPage'
import { CountsPage } from './pages/CountsPage'
import { ProductsPage } from './pages/ProductsPage'
import { UsersPage } from './pages/UsersPage'
import { LoginPage } from './pages/LoginPage'
import { FirstAccessPage } from './pages/FirstAccessPage'
import { getStoredSession, logout } from './services/authService'
import type { Session } from './types/auth'
import type { AppView } from './types/navigation'

function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard')
  const [session, setSession] = useState<Session | null>(getStoredSession)
  if (!session) return <LoginPage onLogin={setSession} />
  if (session.firstAccess) {
    return <FirstAccessPage onComplete={setSession} onLogout={() => { logout(); setSession(null) }} />
  }
  const isAdministrator = session.role === 'ADMINISTRADOR'
  const visibleView = !isAdministrator && activeView !== 'dashboard' && activeView !== 'counts' && activeView !== 'replenishments' ? 'dashboard' : activeView
  const navigate = (view: AppView) => {
    if (view === 'dashboard' || view === 'counts' || view === 'replenishments' || isAdministrator) setActiveView(view)
  }
  const titles: Record<AppView, string> = { replenishments: 'Reposição', dashboard: 'Dashboard', counts: 'Contagens', products: 'Produtos', users: 'Usuários' }
  const pages: Record<AppView, ReactNode> = {
    dashboard: <DashboardPage session={session} onNavigate={navigate} />,
    counts: <CountsPage />,
    replenishments: <ReplenishmentsPage />,
    products: <ProductsPage />,
    users: <UsersPage currentUserId={session.userId} />,
  }

  return (
    <AppShell
      activeView={visibleView}
      title={titles[visibleView]}
      onNavigate={navigate}
      session={session}
      onLogout={() => { logout(); setSession(null); setActiveView('dashboard') }}
    >
      {pages[visibleView]}
    </AppShell>
  )
}

export default App

