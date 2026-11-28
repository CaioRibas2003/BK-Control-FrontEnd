import { API_ROUTES } from '../constants/api'
import type { User, UserPayload } from '../types/user'
import { apiClient } from './apiClient'
import { getServiceError } from './serviceError'

async function request<T>(operation: () => Promise<{ data: T }>): Promise<T> {
  try { return (await operation()).data }
  catch (error) { throw new Error(getServiceError(error), { cause: error }) }
}

export const getUsers = () => request(() => apiClient.get<User[]>(API_ROUTES.users))
export const getInactiveUsers = () => request(() => apiClient.get<User[]>(`${API_ROUTES.users}/inactive`))
export const createUser = (payload: UserPayload) => request(() => apiClient.post<User>(API_ROUTES.users, payload))
export const updateUser = (id: number, payload: UserPayload) => request(() => apiClient.put<User>(`${API_ROUTES.users}/${id}`, payload))
export const deleteUser = (id: number) => request(() => apiClient.delete<void>(`${API_ROUTES.users}/${id}`))
export const reactivateUser = (id: number) => request(() => apiClient.patch<User>(`${API_ROUTES.users}/${id}/reactivate`))
