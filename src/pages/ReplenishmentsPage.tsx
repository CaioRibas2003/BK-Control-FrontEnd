import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { ConfirmationModal } from '../components/ui/ConfirmationModal'
import { Pagination } from '../components/ui/Pagination'
import { usePagination } from '../hooks/usePagination'
import { getProducts } from '../services/productService'
import { deleteReplenishment, getReplenishment, getReplenishments, saveReplenishment, setReplenished } from '../services/replenishmentService'
import type { Product } from '../types/product'
import type { Replenishment } from '../types/replenishment'
import './ReplenishmentsPage.css'

type DraftItem = { id?: number; productId: number; productName: string; productActive: boolean; quantity: string }
const completed = (list: Replenishment) => list.items.length > 0 && list.items.every(item => item.replenished)
const message = (error: unknown) => error instanceof Error ? error.message : 'Não foi possível processar a requisição.'
const date = (value: string) => new Date(value).toLocaleString('pt-BR')
const day = (value: string) => { const d = new Date(value); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('pt-BR')

export function ReplenishmentsPage() {
  const [lists, setLists] = useState<Replenishment[]>([])
  const [selected, setSelected] = useState<Replenishment | null>(null)
  const [mode, setMode] = useState<'list' | 'detail' | 'form'>('list')
  const [products, setProducts] = useState<Product[]>([])
  const [items, setItems] = useState<DraftItem[]>([])
  const [observation, setObservation] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [creatorFilter, setCreatorFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [itemSearch, setItemSearch] = useState('')
  const [itemFilter, setItemFilter] = useState('all')
  const [picker, setPicker] = useState(false)
  const [productSearch, setProductSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState<Replenishment | null>(null)

  useEffect(() => {
    let active = true
    getReplenishments().then(data => { if (active) setLists(data) })
      .catch(e => { if (active) setError(message(e)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function run(action: () => Promise<void>) {
    if (lock.current) return
    lock.current = true; setBusy(true); setError(''); setNotice('')
    try { await action() } catch (e) { setError(message(e)) }
    finally { lock.current = false; setBusy(false) }
  }
  function update(list: Replenishment) {
    setLists(previous => [list, ...previous.filter(entry => entry.id !== list.id)].sort((a, b) => b.id - a.id))
    setSelected(list)
  }
  function back() { setMode('list'); setSelected(null); setPicker(false); setError(''); setItemSearch(''); setItemFilter('all') }
  function open(list: Replenishment, editing: boolean) {
    void run(async () => {
      const current = await getReplenishment(list.id)
      const catalog = editing ? await getProducts() : []
      update(current)
      if (editing) {
        setProducts(catalog); setItems(current.items.map(item => ({ ...item, quantity: item.quantity?.toString() ?? '' })))
        setObservation(current.observation ?? ''); setPicker(false); setProductSearch('')
      }
      setMode(editing ? 'form' : 'detail')
    })
  }
  function create() {
    void run(async () => {
      const catalog = await getProducts()
      setProducts(catalog); setSelected(null); setItems([]); setObservation(''); setPicker(true); setProductSearch(''); setMode('form')
    })
  }
  function save() {
    if (!items.length) { setError('Adicione pelo menos um produto para salvar a lista.'); return }
    if (items.some(item => item.quantity.trim() !== '' && (!Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0))) {
      setError('Informe quantidades maiores que zero ou deixe o campo vazio.'); return
    }
    void run(async () => {
      const saved = await saveReplenishment({
        version: selected?.version, observation: observation.trim() || null,
        items: items.map(item => ({ id: item.id, productId: item.productId, quantity: item.quantity.trim() === '' ? null : Number(item.quantity) })),
      }, selected?.id)
      const editing = selected !== null
      update(saved); back(); setNotice(editing ? 'Lista atualizada com sucesso.' : 'Lista criada com sucesso.')
    })
  }

  const creators = Array.from(new Map(lists.map(list => [list.creatorId, list.creatorName])).entries()).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
  const shown = lists.filter(list => (filter === 'all' || completed(list) === (filter === 'done')) &&
    (!creatorFilter || String(list.creatorId) === creatorFilter) &&
    (!dateFrom || day(list.createdAt) >= dateFrom) && (!dateTo || day(list.createdAt) <= dateTo) &&
    normalize(`${list.id} ${list.creatorName} ${list.observation ?? ''}`).includes(normalize(search.trim())))
  const listPagination = usePagination(shown, [search, filter, creatorFilter, dateFrom, dateTo].join('|'))
  const detailItems = (selected?.items ?? []).filter(item => (itemFilter === 'all' || item.replenished === (itemFilter === 'done')) &&
    normalize(`${item.productName} ${item.barcode}`).includes(normalize(itemSearch.trim())))
  const itemPagination = usePagination(detailItems, [selected?.id, itemSearch, itemFilter].join('|'))
  function clearFilters() { setSearch(''); setFilter('all'); setCreatorFilter(''); setDateFrom(''); setDateTo('') }
  const available = products.filter(product => product.active && !items.some(item => item.productId === product.id) &&
    `${product.name} ${product.barcode}`.toLocaleLowerCase('pt-BR').includes(productSearch.toLocaleLowerCase('pt-BR')))

  return <div className="replenishments-page">
    <div className="replenishment-heading"><div><h2>{mode === 'list' ? 'Listas de reposição' : mode === 'detail' ? `Reposição #${selected?.id}` : selected ? `Editar reposição #${selected.id}` : 'Nova lista de reposição'}</h2><p>Organize os produtos e acompanhe a reposição da equipe.</p></div>
      {mode === 'list' ? <Button variant="primary" disabled={busy || loading} onClick={create}><Plus size={17}/> Nova lista</Button> : <Button disabled={busy} onClick={back}><ArrowLeft size={17}/>{mode === 'form' ? 'Cancelar' : 'Voltar'}</Button>}
    </div>
    {error && <div role="alert" className="replenishment-error">{error}</div>}
    {notice && <div role="status" className="replenishment-notice">{notice}</div>}
    {mode === 'list' && <section className="replenishment-panel">
      <div className="replenishment-filters"><label><Search size={18}/><input aria-label="Pesquisar listas" placeholder="Pesquisar por número, responsável ou observação" value={search} onChange={e => setSearch(e.target.value)}/></label>
        <select aria-label="Filtrar por status" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Todos os status</option><option value="pending">Pendente</option><option value="done">Finalizada</option></select></div>
      <div className="replenishment-filters replenishment-filter-fields"><label>Responsável<select value={creatorFilter} onChange={e => setCreatorFilter(e.target.value)}><option value="">Todos</option>{creators.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <label>Criada a partir de<input type="date" value={dateFrom} max={dateTo || undefined} onChange={e => setDateFrom(e.target.value)}/></label>
        <label>Criada até<input type="date" value={dateTo} min={dateFrom || undefined} onChange={e => setDateTo(e.target.value)}/></label>
        <Button type="button" onClick={clearFilters}>Limpar filtros</Button></div>
      {loading ? <p role="status">Carregando listas...</p> : <div className="replenishment-table"><table><thead><tr><th>Lista</th><th>Responsável</th><th>Criada em</th><th>Status / progresso</th><th>Ações</th></tr></thead><tbody>
        {listPagination.pageItems.map(list => <tr key={list.id}><td>#{list.id}</td><td>{list.creatorName}</td><td>{date(list.createdAt)}</td><td><span className={`replenishment-status ${completed(list) ? 'done' : ''}`}>{completed(list) ? 'Finalizada' : 'Pendente'}</span><small>{list.items.filter(item => item.replenished).length} de {list.items.length} repostos</small></td><td><div className="replenishment-actions"><Button className="replenishment-details" disabled={busy} onClick={() => open(list, false)}>Ver detalhes</Button><Button aria-label={`Editar lista ${list.id}`} disabled={busy} onClick={() => open(list, true)}><Pencil size={17}/></Button><Button aria-label={`Excluir lista ${list.id}`} disabled={busy} onClick={() => { setError(''); setDeleting(list) }}><Trash2 size={17}/></Button></div></td></tr>)}
      </tbody></table>{!shown.length && <p>{lists.length ? 'Nenhuma lista encontrada com os filtros aplicados.' : 'Nenhuma lista cadastrada.'}</p>}</div>}
      {!loading && <Pagination page={listPagination.page} pageSize={listPagination.pageSize} totalItems={listPagination.totalItems} totalPages={listPagination.totalPages} onPageChange={listPagination.setPage} onPageSizeChange={listPagination.setPageSize} itemLabel="listas"/>}
      <div className="replenishment-refresh"><Button disabled={busy || loading} onClick={() => void run(async () => { setLists(await getReplenishments()) })}><RefreshCw size={13}/> Atualizar</Button></div>
    </section>}
    {mode === 'detail' && selected && <section className="replenishment-panel">
      <div className="replenishment-meta"><span>Responsável: <strong>{selected.creatorName}</strong></span><span>Criada em: {date(selected.createdAt)}</span><span className={`replenishment-status ${completed(selected) ? 'done' : ''}`}>{completed(selected) ? 'Finalizada' : 'Pendente'}</span></div>
      {selected.observation && <p className="replenishment-observation">{selected.observation}</p>}
      <label className="replenishment-progress">{selected.items.filter(item => item.replenished).length} de {selected.items.length} produtos repostos<progress max={selected.items.length} value={selected.items.filter(item => item.replenished).length}/></label>
      <p>Marque os produtos conforme forem repostos. Cada alteração é salva automaticamente.</p>
      <div className="replenishment-filters"><label><Search size={18}/><input aria-label="Pesquisar produtos da lista" placeholder="Pesquisar produto por nome ou código de barras" value={itemSearch} onChange={e => setItemSearch(e.target.value)}/></label>
        <select aria-label="Filtrar produtos por situação" value={itemFilter} onChange={e => setItemFilter(e.target.value)}><option value="all">Todos os produtos</option><option value="pending">Não repostos</option><option value="done">Repostos</option></select>
        <Button type="button" onClick={() => { setItemSearch(''); setItemFilter('all') }}>Limpar filtros</Button></div>
      {itemPagination.pageItems.map(item => <label key={item.id} className={`replenishment-check ${item.replenished ? 'checked' : ''}`}><input type="checkbox" checked={item.replenished} disabled={busy} onChange={() => void run(async () => { update(await setReplenished(selected.id, item.id, !item.replenished, selected.version)) })}/><span><strong>{item.productName}</strong><small>{item.barcode}{!item.productActive && ' · Produto inativo'}</small></span><span>{item.quantity === null ? 'Quantidade não informada' : `Quantidade: ${item.quantity}`}</span></label>)}
      {!detailItems.length && <p role="status">Nenhum produto encontrado.</p>}
      <Pagination page={itemPagination.page} pageSize={itemPagination.pageSize} totalItems={itemPagination.totalItems} totalPages={itemPagination.totalPages} onPageChange={itemPagination.setPage} onPageSizeChange={itemPagination.setPageSize} itemLabel="produtos"/>
      <div className="replenishment-actions end"><Button disabled={busy} onClick={() => open(selected, false)}>Atualizar progresso</Button><Button disabled={busy} onClick={() => open(selected, true)}><Pencil size={16}/> Editar lista</Button></div>
    </section>}
    {mode === 'form' && <form className={`replenishment-panel ${selected ? 'editing' : 'creating'}`} onSubmit={e => { e.preventDefault(); save() }}>
      <fieldset disabled={busy}><legend>Produtos para reposição</legend>
        {items.map(item => <div key={item.productId} className="replenishment-row"><strong>{item.productName}{!item.productActive && <small> · Produto inativo</small>}</strong><label>Quantidade (opcional)<input type="number" min="0" step="any" value={item.quantity} onChange={e => setItems(previous => previous.map(row => row.productId === item.productId ? { ...row, quantity: e.target.value } : row))}/></label><Button type="button" aria-label={`Remover ${item.productName}`} onClick={() => setItems(previous => previous.filter(row => row.productId !== item.productId))}><Trash2 size={18}/></Button></div>)}
        {!items.length && <p>Adicione pelo menos um produto à lista.</p>}
        <Button type="button" onClick={() => setPicker(!picker)}><Plus size={17}/> Adicionar produto</Button>
        {picker && <div className="replenishment-picker"><input aria-label="Pesquisar produtos" placeholder="Pesquisar produto por nome ou código de barras" value={productSearch} onChange={e => setProductSearch(e.target.value)}/><ul>{available.map(product => <li key={product.id}><button type="button" onClick={() => setItems(previous => [...previous, { productId: product.id, productName: product.name, productActive: true, quantity: '' }])}><strong>{product.name}</strong><small>{product.barcode}</small></button></li>)}</ul>{!available.length && <p>Nenhum produto disponível para adicionar.</p>}</div>}
        <label className="replenishment-observation-field">Observação (opcional)<textarea rows={3} value={observation} onChange={e => setObservation(e.target.value)}/></label>
        <div className="replenishment-actions end"><Button type="submit" variant="primary">{busy ? 'Salvando...' : selected ? 'Salvar alterações' : 'Salvar lista'}</Button></div>
      </fieldset>
    </form>}
    <ConfirmationModal isOpen={deleting !== null} title="Excluir lista de reposição" message={`A lista #${deleting?.id} e todos os seus itens serão removidos definitivamente para todos os colaboradores.${error ? ` Erro: ${error}` : ''}`} confirmLabel="Confirmar exclusão" variant="danger" isLoading={busy} onCancel={() => { if (!busy) setDeleting(null) }} onConfirm={() => { if (deleting) void run(async () => { await deleteReplenishment(deleting.id, deleting.version); setLists(previous => previous.filter(list => list.id !== deleting.id)); setDeleting(null); setNotice('Lista excluída com sucesso.') }) }}/>
  </div>
}

