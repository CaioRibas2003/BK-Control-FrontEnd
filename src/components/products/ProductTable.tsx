import { Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { toCurrency } from '../../utils/formatters'
import { Button } from '../ui/Button'
import { Pagination } from '../ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import type { Product } from '../../types/product'
import './ProductTable.css'

type ProductTableProps = {
  isLoading: boolean
  products: Product[]
  onCreate: () => void
  onDelete: (product: Product) => void
  onEdit: (product: Product) => void
  onReactivate?: (product: Product) => void
  showInactive?: boolean
  filterKey?: string
  hasFilters?: boolean
}

export function ProductTable({
  isLoading,
  onCreate,
  onDelete,
  onEdit,
  onReactivate,
  products,
  showInactive = false,
  filterKey = '',
  hasFilters = false,
}: ProductTableProps) {
  const pagination = usePagination(products, filterKey)
  return (
    <section className="product-list">
      <div className="section-title">
        <div>
          <p className="eyebrow">{showInactive ? 'Arquivo' : 'Catálogo'}</p>
          <h2>{showInactive ? 'Produtos inativos' : 'Produtos cadastrados'}</h2>
        </div>
        {!showInactive && <Button className="create-button" type="button" variant="primary" onClick={onCreate}>
          Cadastrar produto
        </Button>}
      </div>

      {isLoading ? (
        <div className="empty-state">Carregando produtos...</div>
      ) : products.length === 0 ? (
        <div className="empty-state">{hasFilters ? 'Nenhum produto encontrado com os filtros aplicados.' : 'Nenhum produto cadastrado.'}</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Código de barras</th>
                <th>Preço</th>
                <th className="actions-heading">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pagination.pageItems.map((product) => (
                <tr key={product.id ?? product.barcode}>
                  <td>
                    <strong>{product.name}</strong>
                  </td>
                  <td>{product.barcode}</td>
                  <td>{toCurrency(product.price)}</td>
                  <td className="actions-cell">
                    <div className="action-row">
                      {!showInactive && <Button
                        className="icon-button edit-button"
                        type="button"
                        title="Editar"
                        aria-label={`Editar ${product.name}`}
                        onClick={() => onEdit(product)}
                      >
                        <Pencil aria-hidden="true" size={18} strokeWidth={2.2} />
                      </Button>}
                      {!showInactive && <Button
                        className="icon-button"
                        type="button"
                        variant="danger"
                        title="Inativar"
                        aria-label={`Inativar ${product.name}`}
                        onClick={() => onDelete(product)}
                      >
                        <Trash2 aria-hidden="true" size={18} strokeWidth={2.2} />
                      </Button>}
                      {showInactive && onReactivate && <Button
                        className="icon-button" type="button" title="Reativar"
                        aria-label={`Reativar ${product.name}`} onClick={() => onReactivate(product)}
                      ><RotateCcw aria-hidden="true" size={18} /></Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!isLoading && <Pagination
        page={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
        itemLabel="produtos"
      />}
    </section>
  )
}
