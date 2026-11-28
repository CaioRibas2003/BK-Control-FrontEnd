import { API_ROUTES } from '../constants/api'
import type { ChangePasswordPayload, LoginCredentials, Session, UserRole } from '../types/auth'
import { apiClient } from './apiClient'
import { getServiceError } from './serviceError'

const SESSION_KEY = 'bk-control-session'

function decodeToken(token: string) {
  const encoded = token.split('.')[1]
  if (!encoded) throw new Error('Token de acesso invalido.')
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(decodeURIComponent(escape(atob(normalized)))) as {
    sub: string; id: number; role: UserRole; exp: number
  }
}

export function getStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as Session
    if (typeof session.firstAccess !== 'boolean') {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    const claims = decodeToken(session.token)
    if (claims.exp * 1000 <= Date.now()) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return session
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export async function login(credentials: LoginCredentials): Promise<Session> {
  try {
    const { data } = await apiClient.post<{ token: string; type: string; firstAccess: boolean }>(API_ROUTES.login, credentials)
    const claims = decodeToken(data.token)
    const session = { token: data.token, userId: claims.id, email: claims.sub, role: claims.role, firstAccess: data.firstAccess }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  } catch (error) {
    throw new Error(getServiceError(error), { cause: error })
  }
}

export async function changeFirstAccessPassword(payload: ChangePasswordPayload): Promise<Session> {
  try {
    await apiClient.put(API_ROUTES.firstAccessPassword, payload)
    const session = getStoredSession()
    if (!session) throw new Error('Sessão expirada. Entre novamente.')
    const updatedSession = { ...session, firstAccess: false }
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession))
    return updatedSession
  } catch (error) {
    if (error instanceof Error && error.message === 'Sessão expirada. Entre novamente.') throw error
    throw new Error(getServiceError(error), { cause: error })
  }
}

export function logout() { localStorage.removeItem(SESSION_KEY) }
