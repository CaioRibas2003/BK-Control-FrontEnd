import { apiClient } from './apiClient'
import { getServiceError } from './serviceError'
import type { Count, CountPayload } from '../types/count'
export async function getCounts(): Promise<Count[]> {
 try { return (await apiClient.get<Count[]>('/counts')).data } catch(e) { throw new Error(getServiceError(e), { cause: e }) }
}
export async function getCount(id: number): Promise<Count> {
 try { return (await apiClient.get<Count>(`/counts/${id}`)).data } catch(e) { throw new Error(getServiceError(e), { cause: e }) }
}
export async function saveCount(payload: CountPayload, id?: number): Promise<Count> {
 try { return (id ? await apiClient.put<Count>(`/counts/${id}`, payload) : await apiClient.post<Count>('/counts', payload)).data }
 catch(e) { throw new Error(getServiceError(e), { cause: e }) }
}
