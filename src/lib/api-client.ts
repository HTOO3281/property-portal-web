import axios, { AxiosError } from 'axios'
import type { ApiErrorBody } from '@/types/api'

export const API_ORIGIN = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(
  /\/+$/,
  '',
)
export const API_BASE_URL = `${API_ORIGIN}/api/v1`

export const TOKEN_STORAGE_KEY = 'ppw_token'
export const AUTH_LOGOUT_EVENT = 'auth:logout'

export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_STORAGE_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_STORAGE_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_STORAGE_KEY),
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<ApiErrorBody>) => {
    // Log out when an authenticated request is rejected (expired / invalid token).
    if (error.response?.status === 401 && tokenStore.get()) {
      tokenStore.clear()
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
    }
    return Promise.reject(error)
  },
)

/** Prefix relative `/uploads/...` paths with the API origin. */
export function assetUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path
  }
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

export class ApiError extends Error {
  code: string
  status?: number
  details?: unknown[]
  constructor(message: string, code: string, status?: number, details?: unknown[]) {
    super(message)
    this.code = code
    this.status = status
    this.details = details
  }
}

/** Extract a human readable message from an API / network error. */
export function getErrorMessage(err: unknown, fallback = 'တစ်ခုခု မှားယွင်းနေပါသည်'): string {
  if (axios.isAxiosError<ApiErrorBody>(err)) {
    const body = err.response?.data
    if (body?.error) {
      const first = Array.isArray(body.error.details) ? body.error.details[0] : undefined
      if (body.error.code === 'VALIDATION_ERROR' && first && typeof first === 'object') {
        const d = first as { message?: string; path?: unknown }
        const path = Array.isArray(d.path) ? d.path.join('.') : typeof d.path === 'string' ? d.path : ''
        if (d.message) return path ? `${body.error.message}: ${path} – ${d.message}` : d.message
      }
      return body.error.message || fallback
    }
    if (err.code === 'ERR_NETWORK') return 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။ API ဖွင့်ထားခြင်း ရှိမရှိ စစ်ဆေးပါ။'
    if (err.response?.status === 429) return 'တောင်းဆိုမှု များလွန်းနေပါသည်။ ခဏစောင့်ပြီး ထပ်မံကြိုးစားပါ။'
    return err.message || fallback
  }
  if (err instanceof Error) return err.message
  return fallback
}

export function getErrorStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined
}
