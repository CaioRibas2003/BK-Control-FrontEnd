import axios from 'axios'
import { API_BASE_URL } from '../constants/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const raw = localStorage.getItem('bk-control-session')
  if (raw) {
    try { config.headers.Authorization = `Bearer ${JSON.parse(raw).token}` } catch { localStorage.removeItem('bk-control-session') }
  }
  return config
})
