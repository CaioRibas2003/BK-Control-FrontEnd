import { useEffect, useState, type FormEvent } from 'react'
import { ClipboardList, Plus, ArrowLeft, Search, Trash2, Pencil, RefreshCw, Info, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Pagination } from '../components/ui/Pagination'
import { usePagination } from '../hooks/usePagination'
import { getCounts, getCount, saveCount } from '../services/countService'
import { getProducts } from '../services/productService'
import { getServiceFieldErrors } from '../services/serviceError'
import type { Count, CountItem } from '../types/count'
import type { Product } from '../types/product'
import './CountsPage.css'

type Row = { key: string; id?: number; productId: number; productName: string; productActive: boolean; expirationDate: string; storeQuantity: string; coldRoomQuantity: string }
type SortState<K extends string> = { key: K; direction: 'asc' | 'desc' }
type CountSortKey = 'id' | 'creatorName' | 'createdAt' | 'items' | 'editableUntil'
type ItemSortKey = 'productName' | 'expirationDate' | 'storeQuantity' | 'coldRoomQuantity'
function compareValues(a: string | number, b: string | number) { return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' }) }
function SortHeading<K extends string>({ label, column, sort, onSort }: { label: string; column: K; sort: SortState<K>; onSort: (key: K) => void }) {
 const active = sort.key === column
 const Icon = active ? sort.direction === 'asc' ? ArrowUp : ArrowDown : ArrowUpDown
 return <th aria-sort={active ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none'}><button type="button" className="count-sort" onClick={() => onSort(column)}>{label}<Icon size={14} aria-hidden="true"/></button></th>
}
const dateTime = (value: string) => new Date(value).toLocaleString('pt-BR')
const dateOnly = (value: string) => value.split('-').reverse().join('/')
const rowFor = (p: { id: number; name: string }): Row => ({ key: crypto.randomUUID(), productId: p.id, productName: p.name, productActive: true, expirationDate: '', storeQuantity: '', coldRoomQuantity: '' })
export function CountsPage() {
 const [counts, setCounts] = useState<Count[]>([])
 const [selected, setSelected] = useState<Count | null>(null)
 const [mode, setMode] = useState<'list' | 'view' | 'form'>('list')
 const [rows, setRows] = useState<Row[]>([])
 const [products, setProducts] = useState<Product[]>([])
 const [search, setSearch] = useState('')
 const [listSearch, setListSearch] = useState('')
 const [countSort, setCountSort] = useState<SortState<CountSortKey>>({ key: 'createdAt', direction: 'desc' })
 const [creatorFilter, setCreatorFilter] = useState('')
 const [editingFilter, setEditingFilter] = useState('')
 const [dateFrom, setDateFrom] = useState('')
 const [dateTo, setDateTo] = useState('')
 const [itemSearch, setItemSearch] = useState('')
 const [itemStatus, setItemStatus] = useState('')
 const [itemSort, setItemSort] = useState<SortState<ItemSortKey>>({ key: 'productName', direction: 'asc' })
 const [busy, setBusy] = useState(false)
 const [loading, setLoading] = useState(true)
 const [productsLoading, setProductsLoading] = useState(false)
 const [error, setError] = useState('')
 const [notice, setNotice] = useState('')
 const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
 const [now, setNow] = useState(() => Date.now())
 const expired = !!selected && now >= Date.parse(selected.editableUntil)
 async function loadList() { setLoading(true); try { setCounts(await getCounts()) } catch(e) { setError((e as Error).message) } finally { setLoading(false) } }
 useEffect(() => { let live = true; void getCounts().then(data => { if(live) setCounts(data) }).catch(e => { if(live) setError((e as Error).message) }).finally(() => { if(live) setLoading(false) }); return () => { live = false } }, [])
 useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer) }, [])
 async function open(id: number, edit = false) {
  setItemSearch(''); setItemStatus(''); setBusy(true); setProductsLoading(true); setSearch(''); setError(''); setNotice(''); setFieldErrors({})
  try { const c = await getCount(id); setSelected(c); setRows(c.items.map(i => ({ key: String(i.id), id: i.id, productId: i.productId, productName: i.productName, productActive: i.productActive, expirationDate: i.expirationDate, storeQuantity: String(i.storeQuantity), coldRoomQuantity: String(i.coldRoomQuantity) }))); setMode(edit && c.editable ? 'form' : 'view'); if(edit && !c.editable) setNotice('Prazo encerrado. Esta contagem está disponível somente para consulta.') }
  catch(e) { setError((e as Error).message) } finally { setBusy(false) }
 }
 useEffect(() => {
  if(mode !== 'form') return
  let live = true
  void getProducts().then(data => { if(live) setProducts(data) }).catch(e => { if(live) setError((e as Error).message) }).finally(() => { if(live) setProductsLoading(false) })
  return () => { live = false }
 }, [mode])
 function change(key: string, field: 'expirationDate' | 'storeQuantity' | 'coldRoomQuantity', value: string) { setRows(previous => previous.map(r => r.key === key ? { ...r, [field]: value } : r)) }
 function removeRow(key: string) { setRows(previous => previous.filter(row => row.key !== key)); setFieldErrors({}); setError('') }
 async function submit(event: FormEvent) {
  event.preventDefault(); setError(''); setFieldErrors({}); setNotice('')
  if(!rows.length) { setError('Adicione pelo menos um registro.'); return }
  const errors: Record<string, string> = {}; const seen = new Set<string>()
  rows.forEach((r, index) => {
   if(!r.expirationDate) errors[`items[${index}].expirationDate`] = 'Informe a validade.'
   for(const field of ['storeQuantity', 'coldRoomQuantity'] as const) if(!/^\d+$/.test(r[field]) || Number(r[field]) > 2147483647) errors[`items[${index}].${field}`] = 'Informe um inteiro entre 0 e 2147483647.'
   const key = `${r.productId}/${r.expirationDate}`
   if(seen.has(key)) errors[`items[${index}].expirationDate`] = 'Produto e validade repetidos. Corrija a validade.'
   seen.add(key)
  })
  if(Object.keys(errors).length) { setFieldErrors(errors); setError('Corrija os registros indicados antes de salvar.'); return }
  if(expired) { setError('Prazo de 72 horas encerrado. As alterações não foram salvas.'); return }
  setBusy(true)
  try {
   const c = await saveCount({ version: selected?.version, items: rows.map(r => ({ id: r.id, productId: r.productId, expirationDate: r.expirationDate, storeQuantity: Number(r.storeQuantity), coldRoomQuantity: Number(r.coldRoomQuantity) })) }, selected?.id)
   setSelected(c); setMode('view'); setNotice('Contagem salva com sucesso. Você pode continuar o preenchimento dentro do prazo.'); setCounts(previous => [c, ...previous.filter(old => old.id !== c.id)].sort((a,b) => b.createdAt.localeCompare(a.createdAt)))
  } catch(e) { setError((e as Error).message); setFieldErrors(getServiceFieldErrors(e)) } finally { setBusy(false) }
 }
 function back() { setMode('list'); setSelected(null); setRows([]); setSearch(''); setError(''); setNotice(''); setFieldErrors({}); void loadList() }
 function sortCounts(key: CountSortKey) { setCountSort(previous => ({ key, direction: previous.key === key && previous.direction === 'asc' ? 'desc' : 'asc' })) }
 function sortItems(key: ItemSortKey) { setItemSort(previous => ({ key, direction: previous.key === key && previous.direction === 'asc' ? 'desc' : 'asc' })) }
 const creators = Array.from(new Map(counts.map(c => [c.creatorId, c.creatorName])).entries()).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
 const creationDay = (value: string) => { const date = new Date(value); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
 const countValue = (c: Count): string | number => countSort.key === 'items' ? c.items.length : countSort.key === 'editableUntil' ? Number(now >= Date.parse(c.editableUntil)) : countSort.key === 'createdAt' ? Date.parse(c.createdAt) : c[countSort.key]
 const filteredCounts = counts.filter(c => `${c.id} ${c.creatorName} ${dateTime(c.createdAt)}`.toLocaleLowerCase('pt-BR').includes(listSearch.trim().toLocaleLowerCase('pt-BR')) && (!creatorFilter || String(c.creatorId) === creatorFilter) && (!editingFilter || (now < Date.parse(c.editableUntil)) === (editingFilter === 'open')) && (!dateFrom || creationDay(c.createdAt) >= dateFrom) && (!dateTo || creationDay(c.createdAt) <= dateTo)).sort((a, b) => (compareValues(countValue(a), countValue(b)) || a.id - b.id) * (countSort.direction === 'asc' ? 1 : -1))
 const filteredItems = (selected?.items ?? []).filter((i: CountItem) => `${i.productName} ${i.barcode}`.toLocaleLowerCase('pt-BR').includes(itemSearch.trim().toLocaleLowerCase('pt-BR')) && (!itemStatus || i.productActive === (itemStatus === 'active'))).sort((a, b) => (compareValues(a[itemSort.key], b[itemSort.key]) || a.id - b.id) * (itemSort.direction === 'asc' ? 1 : -1))
 const countPagination = usePagination(filteredCounts, [listSearch, creatorFilter, editingFilter, dateFrom, dateTo, countSort.key, countSort.direction].join('|'))
 const itemPagination = usePagination(filteredItems, [selected?.id, itemSearch, itemStatus, itemSort.key, itemSort.direction].join('|'))
 return <div className="counts-page" aria-busy={busy}>
  <header className="counts-heading"><div><h2><ClipboardList size={24}/> {mode === 'list' ? 'Contagens de produtos' : selected ? `Contagem #${selected.id}` : 'Nova contagem'}</h2><p>Registre as quantidades observadas na loja e na câmara fria.</p></div>{mode === 'list' ? <Button className="create-button" variant="primary" disabled={busy} onClick={() => { setSelected(null); setRows([]); setProductsLoading(true); setSearch(''); setMode('form'); setError(''); setNotice(''); setFieldErrors({}) }}><Plus size={18}/> Nova contagem</Button> : <Button disabled={busy} onClick={back}><ArrowLeft size={18}/> {mode === 'form' ? 'Cancelar' : 'Voltar'}</Button>}</header>
  {error && <div className="count-error" role="alert">{error}</div>}
  {notice && <div className="count-notice" role="status">{notice}</div>}
  {mode === 'list' && <section className="count-panel"><div className="count-list-toolbar"><label className="count-search"><Search size={18}/><input aria-label="Pesquisar contagens" placeholder="Pesquisar por identificação, criador ou data" value={listSearch} onChange={e => setListSearch(e.target.value)}/></label><Button className="count-refresh-button" title="Atualizar listagem" aria-label="Atualizar listagem" onClick={() => void loadList()} disabled={loading || busy}><RefreshCw size={18} aria-hidden="true"/></Button></div><div className="count-filters"><label>Criador<select value={creatorFilter} onChange={e => setCreatorFilter(e.target.value)}><option value="">Todos</option>{creators.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label><label>Edição<select value={editingFilter} onChange={e => setEditingFilter(e.target.value)}><option value="">Todas</option><option value="open">Disponível</option><option value="closed">Somente consulta</option></select></label><label>Criação a partir de<input type="date" value={dateFrom} max={dateTo || undefined} onChange={e => setDateFrom(e.target.value)}/></label><label>Criação até<input type="date" value={dateTo} min={dateFrom || undefined} onChange={e => setDateTo(e.target.value)}/></label><Button onClick={() => { setListSearch(''); setCreatorFilter(''); setEditingFilter(''); setDateFrom(''); setDateTo('') }}>Limpar filtros</Button></div>{loading ? <p role="status">Carregando contagens...</p> : <><div className="count-table-scroll"><table><thead><tr><SortHeading label="Identificação" column="id" sort={countSort} onSort={sortCounts}/><SortHeading label="Criador" column="creatorName" sort={countSort} onSort={sortCounts}/><SortHeading label="Data de criação" column="createdAt" sort={countSort} onSort={sortCounts}/><SortHeading label="Registros" column="items" sort={countSort} onSort={sortCounts}/><SortHeading label="Edição" column="editableUntil" sort={countSort} onSort={sortCounts}/><th>Ações</th></tr></thead><tbody>{countPagination.pageItems.map(c => <tr key={c.id}><td>#{c.id}</td><td>{c.creatorName}</td><td>{dateTime(c.createdAt)}</td><td>{c.items.length}</td><td><span className={`count-badge ${now < Date.parse(c.editableUntil) ? 'is-open' : ''}`}>{now < Date.parse(c.editableUntil) ? 'Disponível' : 'Somente consulta'}</span></td><td><Button className="count-details-button" disabled={busy} onClick={() => void open(c.id)}>Ver detalhes</Button> {now < Date.parse(c.editableUntil) && <Button className="edit-button count-edit-button" title="Editar contagem" aria-label={`Editar contagem #${c.id}`} disabled={busy} onClick={() => void open(c.id, true)}><Pencil size={18}/></Button>}</td></tr>)}</tbody></table></div><Pagination page={countPagination.page} pageSize={countPagination.pageSize} totalItems={countPagination.totalItems} totalPages={countPagination.totalPages} onPageChange={countPagination.setPage} onPageSizeChange={countPagination.setPageSize} itemLabel="contagens"/>{!filteredCounts.length && <p>{counts.length ? 'Nenhuma contagem encontrada.' : 'Nenhuma contagem cadastrada. Selecione Nova contagem para começar.'}</p>}</>}</section>}
  {mode !== 'list' && <>
   {selected && <section className="count-meta"><span><strong>Criador:</strong> {selected.creatorName}</span><span><strong>Criação:</strong> {dateTime(selected.createdAt)}</span><span><strong>Edição até:</strong> {dateTime(selected.editableUntil)}</span></section>}
   <p className="count-help">{expired ? 'Prazo encerrado. Os dados salvos permanecem disponíveis para consulta.' : 'Edição disponível por 72 horas após a criação. Todos os colaboradores podem continuar o preenchimento.'}</p>
   {mode === 'view' && selected && <section className="count-panel"><div className="count-filters"><label>Produto ou código de barras<input type="search" value={itemSearch} onChange={e => setItemSearch(e.target.value)} placeholder="Pesquisar registros"/></label><label>Situação do produto<select value={itemStatus} onChange={e => setItemStatus(e.target.value)}><option value="">Todos</option><option value="active">Ativos</option><option value="inactive">Inativos</option></select></label><Button onClick={() => { setItemSearch(''); setItemStatus('') }}>Limpar filtros</Button></div><div className="count-table-scroll"><table><thead><tr><SortHeading label="Produto" column="productName" sort={itemSort} onSort={sortItems}/><SortHeading label="Validade" column="expirationDate" sort={itemSort} onSort={sortItems}/><SortHeading label="Loja" column="storeQuantity" sort={itemSort} onSort={sortItems}/><SortHeading label="Câmara fria" column="coldRoomQuantity" sort={itemSort} onSort={sortItems}/></tr></thead><tbody>{itemPagination.pageItems.map(i => <tr key={i.id}><td>{i.productName}<small>{i.barcode}{!i.productActive && ' · Produto inativo'}</small></td><td>{dateOnly(i.expirationDate)}</td><td>{i.storeQuantity}</td><td>{i.coldRoomQuantity}</td></tr>)}</tbody></table></div><Pagination page={itemPagination.page} pageSize={itemPagination.pageSize} totalItems={itemPagination.totalItems} totalPages={itemPagination.totalPages} onPageChange={itemPagination.setPage} onPageSizeChange={itemPagination.setPageSize} itemLabel="registros"/>{!filteredItems.length && <p role="status">Nenhum registro encontrado.</p>}{!expired && selected.editable && <Button className="edit-button" variant="primary" disabled={busy} onClick={() => void open(selected.id, true)}>Editar contagem</Button>}</section>}
   {mode === 'form' && <form onSubmit={submit} noValidate className="count-panel"><fieldset disabled={busy || expired}><legend>Registros da contagem <span className="count-info"><button type="button" className="count-info-trigger" aria-label="Informações sobre os registros da contagem" aria-describedby="count-records-help"><Info size={18} aria-hidden="true"/></button><span className="count-info-tooltip" id="count-records-help" role="tooltip"><ul><li>Você pode salvar apenas os produtos já contados.</li><li>Preencha todos os campos das linhas adicionadas.</li><li>Zero é permitido.</li><li>Registros podem ser removidos durante o preenchimento e a edição.</li><li>A contagem não pode ser excluída após ser salva.</li></ul></span></span></legend>{!rows.length && <p>Adicione os produtos que deseja contar. Cada validade ocupa uma linha.</p>}{rows.map((r, index) => <div className="count-row" key={r.key}><div className="count-row-product"><strong>{r.productName}</strong><small>Registro {index + 1}{!r.productActive && ' · Produto inativo'}</small></div>{(['expirationDate', 'storeQuantity', 'coldRoomQuantity'] as const).map(field => <div className="count-field" key={field}><label>{field === 'expirationDate' ? 'Validade' : field === 'storeQuantity' ? 'Quantidade na loja' : 'Quantidade na câmara'} <span className="required-mark">*</span><input required type={field === 'expirationDate' ? 'date' : 'number'} min={field === 'expirationDate' ? undefined : 0} max={field === 'expirationDate' ? undefined : 2147483647} step={field === 'expirationDate' ? undefined : 1} value={r[field]} aria-invalid={!!fieldErrors[`items[${index}].${field}`]} onChange={e => change(r.key, field, e.target.value)}/>{fieldErrors[`items[${index}].${field}`] && <span className="field-error">{fieldErrors[`items[${index}].${field}`]}</span>}</label>{field === 'expirationDate' && r.productActive && <Button className="create-button count-add-expiration" type="button" title="Adicionar outra validade" aria-label={`Adicionar outra validade para ${r.productName}`} onClick={() => setRows(previous => [...previous, rowFor({ id: r.productId, name: r.productName })])}><Plus size={18}/></Button>}</div>)}<div className="count-row-actions"><Button type="button" variant="danger" aria-label={`Remover registro ${index + 1} de ${r.productName}`} onClick={() => removeRow(r.key)} title="Remover registro"><Trash2 size={18}/></Button></div></div>)}
   <div className="count-picker"><input type="search" aria-label="Pesquisar produtos por nome ou código de barras" placeholder="Pesquisar nome ou código de barras para adicionar um produto" value={search} onKeyDown={e => { if(e.key === 'Enter') e.preventDefault() }} onChange={e => setSearch(e.target.value)}/>{search.trim() && (productsLoading ? <p role="status">Carregando produtos...</p> : <><ul>{products.filter(p => `${p.name} ${p.barcode}`.toLowerCase().includes(search.trim().toLowerCase())).map(p => <li key={p.id}><button className="count-product-result" type="button" onClick={() => { setRows(previous => [...previous, rowFor(p)]); setSearch('') }}><span>{p.name}<small>{p.barcode}</small></span></button></li>)}</ul>{!products.some(p => `${p.name} ${p.barcode}`.toLowerCase().includes(search.trim().toLowerCase())) && <p role="status">Nenhum produto encontrado.</p>}</>)}</div>
   </fieldset><div className="count-actions"><Button className={selected ? 'edit-button' : 'create-button'} type="submit" variant="primary" disabled={busy || expired}>{busy ? 'Salvando...' : 'Salvar alterações'}</Button></div></form>}
  </>}
 </div>
}
