import type { UserRole } from './auth'

export type User = {
  id: number
  name: string
  email: string
  cpf: string
  role: UserRole
  active: boolean
  firstAccess: boolean
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export type UserPayload = Pick<User, 'name' | 'email' | 'cpf' | 'role'> & { password: string }
export type UserFormValues = UserPayload

export const emptyUserForm: UserFormValues = {
  name: '', email: '', cpf: '', password: '', role: 'COLABORADOR',
}
