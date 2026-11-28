export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const API_ROUTES = {
  login: '/auth/login',
  firstAccessPassword: '/auth/first-access/password',
  products: '/products',
  users: '/users',
}
