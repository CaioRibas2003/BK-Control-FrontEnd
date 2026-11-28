export type UserRole = 'ADMINISTRADOR' | 'COLABORADOR'

export type Session = {
  token: string
  userId: number
  email: string
  role: UserRole
  firstAccess: boolean
}

export type LoginCredentials = { email: string; password: string }
export type ChangePasswordPayload = { newPassword: string }
