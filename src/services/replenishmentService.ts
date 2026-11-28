import { apiClient } from './apiClient'
import { getServiceError } from './serviceError'
import type { Replenishment, ReplenishmentPayload } from '../types/replenishment'

const route = '/replenishments'

async function request<T>(operation: () => Promise<{ data: T }>): Promise<T> {
  try { return (await operation()).data }
  catch (error) { throw new Error(getServiceError(error), { cause: error }) }
}

export const getReplenishments = () => request(() => apiClient.get<Replenishment[]>(route))
export const getReplenishment = (id: number) => request(() => apiClient.get<Replenishment>(`${route}/${id}`))
export const saveReplenishment = (payload: ReplenishmentPayload, id?: number) => request(() => id === undefined
  ? apiClient.post<Replenishment>(route, payload)
  : apiClient.put<Replenishment>(`${route}/${id}`, payload))
export const deleteReplenishment = (id: number, version: number) => request(() => apiClient.delete<void>(`${route}/${id}`, { params: { version } }))
export const setReplenished = (id: number, itemId: number, replenished: boolean, version: number) =>
  request(() => apiClient.patch<Replenishment>(`${route}/${id}/items/${itemId}`, { replenished, version }))
