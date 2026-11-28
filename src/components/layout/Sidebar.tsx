import type { AppView } from '../../types/navigation'
import type { Session } from '../../types/auth'
import { ClipboardList, Box, LayoutDashboard, LogOut, Users } from 'lucide-react'
import bkLogo from '../../assets/bk-logo.png'
import './Sidebar.css'

type SidebarProps = {
  activeView: AppView
  onNavigate: (view: AppView) => void
  session: Session
  onLogout: () => void
}

export function Sidebar({
  activeView,
  onNavigate,
  session,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand-block">
        <button
          className="brand-home"
          type="button"
          aria-label="Ir para Dashboard"
          onClick={() => onNavigate('dashboard')}
        >
          <img className="brand-logo" src={bkLogo} alt="BK Control" />
          <span className="brand-text">
            <strong>BK Control</strong>
            <span>Bread King Londrina</span>
          </span>
        </button>
      </div>

      <nav className="main-nav" aria-label="Menu principal">
        <button className={`nav-item ${activeView === 'dashboard' ? 'is-active' : ''}`} type="button" onClick={() => onNavigate('dashboard')}><LayoutDashboard className="nav-icon"/><span className="nav-label">Dashboard</span></button>
        {session.role === 'ADMINISTRADOR' && <button
          className={`nav-item ${activeView === 'products' ? 'is-active' : ''}`}
          type="button"
          title="Produtos"
          onClick={() => onNavigate('products')}
        >
          <Box className="nav-icon" />
          <span className="nav-label">Produtos</span>
        </button>}
        {session.role === 'ADMINISTRADOR' && <button className={`nav-item ${activeView === 'users' ? 'is-active' : ''}`} type="button" onClick={() => onNavigate('users')}><Users className="nav-icon"/><span className="nav-label">Usuários</span></button>}
        <button className={`nav-item ${activeView === 'counts' ? 'is-active' : ''}`} type="button" onClick={() => onNavigate('counts')}><ClipboardList className="nav-icon"/><span className="nav-label">Contagens</span></button>
      <button className={`nav-item ${activeView === 'replenishments' ? 'is-active' : ''}`} type="button" onClick={() => onNavigate('replenishments')}><ClipboardList className="nav-icon"/><span className="nav-label">Reposição</span></button></nav>

      <div className="sidebar-user"><div><strong>{session.email}</strong><span>{session.role === 'ADMINISTRADOR' ? 'Administrador' : 'Colaborador'}</span></div><button type="button" aria-label="Sair" title="Sair" onClick={onLogout}><LogOut size={19}/></button></div>
    </aside>
  )
}

