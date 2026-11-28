import { useEffect, useState } from 'react'
import { ClipboardList, ArrowRight, Box, Users } from 'lucide-react'
import { getProducts } from '../services/productService'
import { getUsers } from '../services/userService'
import type { Session } from '../types/auth'
import type { AppView } from '../types/navigation'
import './DashboardPage.css'

export function DashboardPage({ session, onNavigate }: { session: Session; onNavigate: (view: AppView) => void }) {
  const [products, setProducts] = useState<number | null>(null); const [users, setUsers] = useState<number | null>(null)
  useEffect(() => { if(session.role==='ADMINISTRADOR') { void getProducts().then(data=>setProducts(data.length)).catch(()=>setProducts(0)); void getUsers().then(data=>setUsers(data.length)).catch(()=>setUsers(0)) } }, [session.role])
  return <div className="dashboard"><section className="dashboard-cards">{session.role==='ADMINISTRADOR'&&<><button onClick={()=>onNavigate('products')}><Box/><span><small>Catálogo ativo</small><strong>{products ?? '—'} produtos</strong></span><ArrowRight/></button><button onClick={()=>onNavigate('users')}><Users/><span><small>Equipe ativa</small><strong>{users ?? '—'} usuários</strong></span><ArrowRight/></button></>}<button onClick={()=>onNavigate('counts')}><ClipboardList/><span><small>Levantamento de produtos</small><strong>Contagens</strong></span><ArrowRight/></button><button onClick={()=>onNavigate('replenishments')}><ClipboardList/><span><small>Reposição da equipe</small><strong>Listas de reposição</strong></span><ArrowRight/></button></section></div>
}

