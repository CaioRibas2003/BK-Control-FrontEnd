import { API_ROUTES } from '../constants/api'
import { apiClient } from './apiClient'
import type { Product, ProductPayload } from '../types/product'
import { getServiceError } from './serviceError'

export async function getProducts(): Promise<Product[]> {
  try {
    const { data } = await apiClient.get<Product[]>(API_ROUTES.products)
    return data
  } catch (error) {
    throw new Error(getServiceError(error), { cause: error })
  }
}

export async function getInactiveProducts(): Promise<Product[]> {
  try { return (await apiClient.get<Product[]>(`${API_ROUTES.products}/inactive`)).data }
  catch (error) { throw new Error(getServiceError(error), { cause: error }) }
}

export async function reactivateProduct(id: number): Promise<void> {
  try { await apiClient.patch(`${API_ROUTES.products}/${id}/reactivate`) }
  catch (error) { throw new Error(getServiceError(error), { cause: error }) }
}

export async function createProduct(payload: ProductPayload): Promise<void> {
  try {
    await apiClient.post<Product>(API_ROUTES.products, payload)
  } catch (error) {
    throw new Error(getServiceError(error), { cause: error })
  }
}

export async function updateProduct(id: number, payload: ProductPayload): Promise<void> {
  try {
    await apiClient.put<Product>(`${API_ROUTES.products}/${id}`, payload)
  } catch (error) {
    throw new Error(getServiceError(error), { cause: error })
  }
}

export async function deleteProduct(id: number): Promise<void> {
  try {
    await apiClient.delete(`${API_ROUTES.products}/${id}`)
  } catch (error) {
    throw new Error(getServiceError(error), { cause: error })
  }
}
