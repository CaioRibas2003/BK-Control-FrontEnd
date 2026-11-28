import { getServiceFieldErrors } from '../services/serviceError'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Pencil, RotateCcw, Trash2, UserPlus } from 'lucide-react'
import { UserForm } from '../components/users/UserForm'
import { Button } from '../components/ui/Button'
import { ConfirmationModal } from '../components/ui/ConfirmationModal'
import { FeedbackMessage } from '../components/ui/FeedbackMessage'
import { MetricCard } from '../components/ui/MetricCard'
import { Modal } from '../components/ui/Modal'
import { Pagination } from '../components/ui/Pagination'
import { usePagination, type PaginationState } from '../hooks/usePagination'
import { createUser, deleteUser, getInactiveUsers, getUsers, reactivateUser, updateUser } from '../services/userService'
import { emptyUserForm, type User, type UserFormValues, type UserPayload } from '../types/user'
import './UsersPage.css'
import '../components/ui/ListFilters.css'
import { formatCpf } from '../utils/formatters'

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function UsersPage({ currentUserId }: { currentUserId: number }) {
  const [users, setUsers] = useState<User[]>([])
  const [inactive, setInactive] = useState<User[]>([])
  const [form, setForm] = useState<UserFormValues>(emptyUserForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [pendingEdit, setPendingEdit] = useState<UserPayload | null>(null)
  const [pendingDeactivation, setPendingDeactivation] = useState<User | null>(null)
  const [pendingReactivation, setPendingReactivation] = useState<User | null>(null)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'ADMINISTRADOR' | 'COLABORADOR'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [sortBy, setSortBy] = useState<'default' | 'name-asc' | 'name-desc'>('default')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [active, archived] = await Promise.all([getUsers(), getInactiveUsers()])
      setUsers(active)
      setInactive(archived)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar usuários.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function close() {
    setOpen(false)
    setEditingId(null)
    setFieldErrors({})
    setForm(emptyUserForm)
  }

  function edit(user: User) {
    setEditingId(user.id)
    setForm({ name: user.name, email: user.email, cpf: user.cpf, password: '', role: user.role })
    setOpen(true)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    const payload = { ...form, name: form.name.trim(), email: form.email.trim(), cpf: form.cpf }
    if (editingId) {
      setPendingEdit(payload)
      return
    }
    setSaving(true)
    try {
      await createUser(payload)
      setSuccess('Usuário cadastrado.')
      close()
      await load()
    } catch (err) {
      const fields = getServiceFieldErrors(err)
      setFieldErrors(fields)
      setError(Object.keys(fields).length ? '' : err instanceof Error ? err.message : 'Erro ao salvar.')
    } finally {
      setSaving(false)
    }
  }

  async function confirmEdit() {
    if (!editingId || !pendingEdit) return
    setSaving(true)
    setError('')
    setFieldErrors({})
    try {
      await updateUser(editingId, pendingEdit)
      setPendingEdit(null)
      setSuccess('Usuário atualizado.')
      close()
      await load()
    } catch (err) {
      const fields = getServiceFieldErrors(err)
      setFieldErrors(fields)
      setError(Object.keys(fields).length ? '' : err instanceof Error ? err.message : 'Erro ao atualizar.')
      setPendingEdit(null)
    } finally {
      setSaving(false)
    }
  }

  async function confirmDeactivation() {
    if (!pendingDeactivation) return
    try {
      await deleteUser(pendingDeactivation.id)
      setPendingDeactivation(null)
      setSuccess('Usuário inativado.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao inativar.')
    }
  }

  function requestDeactivation(user: User) {
    setSuccess('')
    if (user.id === currentUserId) {
      setError('Você não pode inativar o próprio usuário enquanto estiver conectado.')
      return
    }
    setError('')
    setFieldErrors({})
    setPendingDeactivation(user)
  }

  async function confirmReactivation() {
    const user = pendingReactivation
    if (!user) return
    try {
      await reactivateUser(user.id)
      setPendingReactivation(null)
      setSuccess('Usuário reativado.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao reativar.')
    }
  }

  const normalizedSearch = normalizeSearch(search.trim())
  const matchesFilters = (user: User) => {
    const matchesSearch = !normalizedSearch
      || normalizeSearch(user.name).includes(normalizedSearch)
      || normalizeSearch(user.email).includes(normalizedSearch)
      || user.cpf.includes(normalizedSearch)
    return matchesSearch && (roleFilter === 'all' || user.role === roleFilter)
  }
  const sortUsers = (items: User[]) => [...items].sort((first, second) => {
    if (sortBy === 'name-asc') return first.name.localeCompare(second.name, 'pt-BR')
    if (sortBy === 'name-desc') return second.name.localeCompare(first.name, 'pt-BR')
    return 0
  })
  const filteredUsers = sortUsers(users.filter(matchesFilters))
  const filteredInactive = sortUsers(inactive.filter(matchesFilters))
  const hasFilters = Boolean(normalizedSearch || roleFilter !== 'all')
  const filterKey = [normalizedSearch, roleFilter, statusFilter, sortBy].join('|')
  const activePagination = usePagination(filteredUsers, filterKey)
  const inactivePagination = usePagination(filteredInactive, filterKey)
  function clearFilters() {
    setSearch('')
    setRoleFilter('all')
    setStatusFilter('all')
    setSortBy('default')
  }

  const table = (pagination: PaginationState<User>, archived = false) => <><div className="table-wrap">
    <table><thead><tr><th>Usuário</th><th>CPF</th><th>Perfil</th><th className="actions-heading">Ações</th></tr></thead>
      <tbody>{pagination.pageItems.map((user) => <tr key={user.id}>
        <td><strong>{user.name}</strong><span>{user.email}</span></td><td>{formatCpf(user.cpf)}</td>
        <td><span className="role-badge">{user.role === 'ADMINISTRADOR' ? 'Administrador' : 'Colaborador'}</span></td>
        <td className="actions-cell"><div className="action-row">{archived
          ? <Button className="icon-button" title="Reativar" onClick={() => setPendingReactivation(user)}><RotateCcw size={18} /></Button>
          : <><Button className="icon-button edit-button" title="Editar" onClick={() => edit(user)}><Pencil size={18} /></Button><Button className="icon-button" variant="danger" title="Inativar" onClick={() => requestDeactivation(user)}><Trash2 size={18} /></Button></>}
        </div></td>
      </tr>)}</tbody></table>
    {!loading && !pagination.totalItems && <div className="empty-state">{hasFilters ? 'Nenhum usuário encontrado com os filtros aplicados.' : 'Nenhum usuário nesta lista.'}</div>}
  </div>
  <Pagination page={pagination.page} pageSize={pagination.pageSize} totalItems={pagination.totalItems} totalPages={pagination.totalPages} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} itemLabel="usuários" /></>

  const administratorCount = users.filter((user) => user.role === 'ADMINISTRADOR').length
  const collaboratorCount = users.filter((user) => user.role === 'COLABORADOR').length

  return <>
    {error && !open && <FeedbackMessage type="error" message={error} onDismiss={() => setError('')} />}{success && <FeedbackMessage type="success" message={success} onDismiss={() => setSuccess('')} />}
    <section className="metrics-grid"><MetricCard label="Usuários ativos" value={users.length} /><MetricCard compact label="Administradores / Colaboradores" value={`${administratorCount} ADM • ${collaboratorCount} COLAB`} /></section>
    <div className="list-filters" role="search"><label className="list-filters__search">Pesquisar<input type="search" placeholder="Nome, e-mail ou CPF" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label>Perfil<select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as 'all' | 'ADMINISTRADOR' | 'COLABORADOR')}><option value="all">Todos</option><option value="ADMINISTRADOR">Administradores</option><option value="COLABORADOR">Colaboradores</option></select></label><label>Status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | 'active' | 'inactive')}><option value="all">Todos</option><option value="active">Ativos</option><option value="inactive">Inativos</option></select></label><label>Ordenar por<select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)}><option value="default">Padrão</option><option value="name-asc">Nome A–Z</option><option value="name-desc">Nome Z–A</option></select></label><Button type="button" onClick={clearFilters}>Limpar filtros</Button></div>
    {statusFilter !== 'inactive' && <section className="users-panel"><header><div><p className="eyebrow">Equipe</p><h2>Usuários ativos</h2></div><Button className="create-button" variant="primary" onClick={() => setOpen(true)}><UserPlus size={18} /> Novo usuário</Button></header>{loading ? <div className="empty-state">Carregando...</div> : table(activePagination)}</section>}
    {statusFilter !== 'active' && <section className="users-panel users-inactive"><header><div><p className="eyebrow">Arquivo</p><h2>Usuários inativos</h2></div></header>{table(inactivePagination, true)}</section>}
    <Modal isOpen={open} title={editingId ? 'Editar usuário' : 'Cadastrar usuário'} onClose={close}><UserForm form={form} editing={Boolean(editingId)} saving={saving} error={error} fieldErrors={fieldErrors} onChange={(field, value) => { setError(''); setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next }); setForm((current) => ({ ...current, [field]: value })) }} onSubmit={submit} /></Modal>
    <ConfirmationModal confirmLabel="Salvar alterações" isLoading={saving} isOpen={pendingEdit !== null} message="Confirma as alterações realizadas neste usuário?" title="Confirmar edição" onCancel={() => setPendingEdit(null)} onConfirm={() => void confirmEdit()} />
    <ConfirmationModal confirmLabel="Inativar usuário" isOpen={pendingDeactivation !== null} message={`Confirma a inativação de ${pendingDeactivation?.name ?? 'este usuário'}?`} title="Confirmar inativação" variant="danger" onCancel={() => setPendingDeactivation(null)} onConfirm={() => void confirmDeactivation()} />
    <ConfirmationModal confirmLabel="Reativar usuário" isOpen={pendingReactivation !== null} message={`Confirma a reativação de ${pendingReactivation?.name ?? 'este usuário'}?`} title="Confirmar reativação" onCancel={() => setPendingReactivation(null)} onConfirm={() => void confirmReactivation()} />
  </>
}
