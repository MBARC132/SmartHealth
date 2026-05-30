import type { AuthResponse } from '../types'

const TOKEN_KEY = 'jalrakshak-auth'
const REPORT_QUEUE_KEY = 'jalrakshak-offline-reports'

export function loadAuth() {
  const raw = localStorage.getItem(TOKEN_KEY)
  return raw ? (JSON.parse(raw) as AuthResponse) : null
}

export function saveAuth(value: AuthResponse | null) {
  if (!value) {
    localStorage.removeItem(TOKEN_KEY)
    return
  }
  localStorage.setItem(TOKEN_KEY, JSON.stringify(value))
}

export function loadQueuedReports<T>() {
  const raw = localStorage.getItem(REPORT_QUEUE_KEY)
  return raw ? (JSON.parse(raw) as T[]) : []
}

export function saveQueuedReports<T>(items: T[]) {
  localStorage.setItem(REPORT_QUEUE_KEY, JSON.stringify(items))
}
