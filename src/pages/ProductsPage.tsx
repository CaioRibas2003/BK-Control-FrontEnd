import { getServiceFieldErrors } from '../services/serviceError'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ProductForm } from '../components/products/ProductForm'
import { ProductTable } from '../components/products/ProductTable'
import { FeedbackMessage } from '../components/ui/FeedbackMessage'
import { MetricCard } from '../components/ui/MetricCard'
import { Modal } from '../components/ui/Modal'
import { ConfirmationModal } from '../components/ui/ConfirmationModal'
import { Button } from '../components/ui/Button'
import {
  createProduct,
  deleteProduct,
  getProducts,
  getInactiveProducts,
  reactivateProduct,
  updateProduct,
} from '../services/productService'
import {
  emptyProductForm,
  type Product,
  type ProductFormValues,
  type ProductPayload,
} from '../types/product'
import { parseBrazilianDecimal, toCurrency } from '../utils/formatters'
import './ProductsPage.css'
import '../components/ui/ListFilters.css'

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [inactiveProducts, setInactiveProducts] = useState<Product[]>([])
  const [form, setForm] = useState<ProductFormValues>(emptyProductForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [sortBy, setSortBy] = useState<'default' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc'>('default')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [pendingEdit, setPendingEdit] = useState<ProductPayload | null>(null)
  const [pendingDeactivation, setPendingDeactivation] = useState<Product | null>(null)
  const [pendingReactivation, setPendingReactivation] = useState<Product | null>(null)

  const totalCatalogValue = useMemo(
    () =>
      products.reduce(
        (sum, product) => sum + Number(product.price || 0),
        0,
      ),
    [products],
  )

  const averagePrice = products.length ? totalCatalogValue / products.length : 0
  const normalizedSearch = normalizeSearch(search.trim())
  const minPriceValue = minPrice.trim() ? parseBrazilianDecimal(minPrice) : null
  const maxPriceValue = maxPrice.trim() ? parseBrazilianDecimal(maxPrice) : null
  const matchesSearch = (product: Product) => (!normalizedSearch
    || normalizeSearch(product.name).includes(normalizedSearch)
    || product.barcode.includes(normalizedSearch))
    && (minPriceValue === null || Number.isNaN(minPriceValue) || Number(product.price) >= minPriceValue)
    && (maxPriceValue === null || Number.isNaN(maxPriceValue) || Number(product.price) <= maxPriceValue)
  const hasFilters = Boolean(normalizedSearch || minPrice.trim() || maxPrice.trim())
  const filterKey = [normalizedSearch, minPrice, maxPrice, sortBy, statusFilter].join('|')
  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setSortBy('default')
    setMinPrice('')
    setMaxPrice('')
  }
  const sortProducts = (items: Product[]) => [...items].sort((first, second) => {
    if (sortBy === 'name-asc') return first.name.localeCompare(second.name, 'pt-BR')
    if (sortBy === 'name-desc') return second.name.localeCompare(first.name, 'pt-BR')
    if (sortBy === 'price-asc') return Number(first.price) - Number(second.price)
    if (sortBy === 'price-desc') return Number(second.price) - Number(first.price)
    return 0
  })
  const filteredProducts = sortProducts(products.filter(matchesSearch))
  const filteredInactiveProducts = sortProducts(inactiveProducts.filter(matchesSearch))

  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true)
      setError('')
    setFieldErrors({})
      const data = await getProducts()
      setProducts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao carregar.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const loadInactive = useCallback(async () => {
    try {
      setInactiveProducts(await getInactiveProducts())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar inativos.')
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => Promise.all([loadProducts(), loadInactive()]))
  }, [loadInactive, loadProducts])

  function handleChange(field: keyof ProductFormValues, value: string) {
    setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next })
    setError('')
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setFieldErrors({})
    setForm(emptyProductForm)
    setEditingId(null)
  }

  function openCreateModal() {
    resetForm()
    setSuccess('')
    setError('')
    setFieldErrors({})
    setIsProductModalOpen(true)
  }

  function closeProductModal() {
    setIsProductModalOpen(false)
    resetForm()
  }

  function editProduct(product: Product) {
    setEditingId(product.id ?? null)
    setForm({
      name: product.name ?? '',
      barcode: product.barcode ?? '',
      price: product.price == null ? '' : Number(product.price).toFixed(2).replace('.', ','),
    })
    setSuccess('')
    setError('')
    setFieldErrors({})
    setIsProductModalOpen(true)
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    setSuccess('')

    const payload: ProductPayload = {
      name: form.name.trim(),
      barcode: form.barcode.trim(),
      price: parseBrazilianDecimal(form.price),
    }

    if (editingId) {
      setPendingEdit(payload)
      return
    }

    setIsSaving(true)
    try {
        await createProduct(payload)
      setSuccess('Produto criado.')
      resetForm()
      setIsProductModalOpen(false)
      await loadProducts()
    } catch (err) {
      const fields = getServiceFieldErrors(err)
      setFieldErrors(fields)
      setError(Object.keys(fields).length ? '' : err instanceof Error ? err.message : 'Erro inesperado ao salvar.')
    } finally {
      setIsSaving(false)
    }
  }

  async function confirmEdit() {
    if (!editingId || !pendingEdit) return
    setIsSaving(true)
    setError('')
    setFieldErrors({})
    try {
      await updateProduct(editingId, pendingEdit)
      setPendingEdit(null)
      setSuccess('Produto atualizado.')
      resetForm()
      setIsProductModalOpen(false)
      await loadProducts()
    } catch (err) {
      const fields = getServiceFieldErrors(err)
      setFieldErrors(fields)
      setError(Object.keys(fields).length ? '' : err instanceof Error ? err.message : 'Erro inesperado ao atualizar.')
      setPendingEdit(null)
    } finally {
      setIsSaving(false)
    }
  }

  async function confirmReactivation() {
    const product = pendingReactivation
    if (!product) return
    try {
      await reactivateProduct(product.id)
      setPendingReactivation(null)
      setSuccess('Produto reativado.')
      await Promise.all([loadProducts(), loadInactive()])
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao reativar.') }
  }

  async function removeProduct(product: Product) {
    if (!product.id) {
      return
    }

    setPendingDeactivation(product)
  }

  async function confirmDeactivation() {
    const product = pendingDeactivation
    if (!product?.id) return
    try {
      setError('')
    setFieldErrors({})
      setSuccess('')
      await deleteProduct(product.id)
      const inactiveProduct: Product = {
        ...product,
        active: false,
        deletedAt: new Date().toISOString(),
      }
      setProducts((current) => current.filter((item) => item.id !== product.id))
      setInactiveProducts((current) => [
        inactiveProduct,
        ...current.filter((item) => item.id !== product.id),
      ])
      setSuccess('Produto inativado.')
      setPendingDeactivation(null)

      if (editingId === product.id) {
        resetForm()
      }

      await Promise.all([loadProducts(), loadInactive()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao inativar.')
    }
  }

  return (
    <>
      <section className="metrics-grid" aria-label="Resumo">
        <MetricCard label="Produtos" value={products.length} />
        <MetricCard label="Preço médio" value={toCurrency(averagePrice)} />
      </section>

      {error && !isProductModalOpen && <FeedbackMessage message={error} type="error" onDismiss={() => setError('')} />}
      {success && <FeedbackMessage message={success} type="success" onDismiss={() => setSuccess('')} />}

      <div className="list-filters" role="search">
        <label className="list-filters__search">Pesquisar
          <input type="search" placeholder="Nome ou código de barras" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label>Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | 'active' | 'inactive')}>
            <option value="all">Todos</option><option value="active">Ativos</option><option value="inactive">Inativos</option>
          </select>
        </label>
        <label>Preço mínimo
          <input inputMode="decimal" placeholder="0,00" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
        </label>
        <label>Preço máximo
          <input inputMode="decimal" placeholder="0,00" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
        </label>
        <label>Ordenar por
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)}>
            <option value="default">Padrão</option><option value="name-asc">Nome A–Z</option><option value="name-desc">Nome Z–A</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option>
          </select>
        </label>
        <Button type="button" onClick={clearFilters}>Limpar filtros</Button>
      </div>

      {statusFilter !== 'inactive' && <ProductTable
        isLoading={isLoading}
        products={filteredProducts}
        filterKey={filterKey}
        hasFilters={hasFilters}
        onCreate={openCreateModal}
        onDelete={removeProduct}
        onEdit={editProduct}
      />}
      {statusFilter !== 'active' && <div className="inactive-section">
        <ProductTable isLoading={false} products={filteredInactiveProducts} filterKey={filterKey} hasFilters={hasFilters} onCreate={openCreateModal}
          onDelete={removeProduct} onEdit={editProduct} onReactivate={setPendingReactivation} showInactive />
      </div>}

      <Modal
        isOpen={isProductModalOpen}
        title={editingId ? 'Atualizar produto' : 'Cadastrar produto'}
        onClose={closeProductModal}
      >
        <ProductForm
          form={form}
          isEditing={Boolean(editingId)}
          isSaving={isSaving}
          error={error} fieldErrors={fieldErrors}
          onChange={handleChange}
          onSubmit={saveProduct}
        />
      </Modal>

      <ConfirmationModal
        confirmLabel="Salvar alterações"
        isLoading={isSaving}
        isOpen={pendingEdit !== null}
        message="Confirma as alterações realizadas neste produto?"
        title="Confirmar edição"
        onCancel={() => setPendingEdit(null)}
        onConfirm={() => void confirmEdit()}
      />

      <ConfirmationModal
        confirmLabel="Inativar produto"
        isOpen={pendingDeactivation !== null}
        message={`Confirma a inativação de ${pendingDeactivation?.name ?? 'este produto'}?`}
        title="Confirmar inativação"
        variant="danger"
        onCancel={() => setPendingDeactivation(null)}
        onConfirm={() => void confirmDeactivation()}
      />

      <ConfirmationModal
        confirmLabel="Reativar produto"
        isOpen={pendingReactivation !== null}
        message={`Confirma a reativação de ${pendingReactivation?.name ?? 'este produto'}?`}
        title="Confirmar reativação"
        onCancel={() => setPendingReactivation(null)}
        onConfirm={() => void confirmReactivation()}
      />
    </>
  )
}
