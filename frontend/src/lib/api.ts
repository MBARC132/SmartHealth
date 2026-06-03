import type {
  AlertItem,
  AnalyticsResponse,
  AuthResponse,
  DashboardSummary,
  PredictionEnvelope,
  Village,
  VillagePayload,
} from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8010/api'

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(error || 'Request failed')
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const api = {
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: { full_name: string; email: string; password: string; role: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  dashboard: (token: string) => request<DashboardSummary>('/dashboard-summary', {}, token),
  alerts: (token: string) => request<AlertItem[]>('/alerts', {}, token),
  villages: (token: string) => request<Village[]>('/villages', {}, token),
  createVillage: (token: string, body: VillagePayload) =>
    request<Village>('/villages', { method: 'POST', body: JSON.stringify(body) }, token),
  updateVillage: (token: string, villageId: number, body: VillagePayload) =>
    request<Village>(`/villages/${villageId}`, { method: 'PUT', body: JSON.stringify(body) }, token),
  deleteVillage: (token: string, villageId: number) =>
    request<void>(`/villages/${villageId}`, { method: 'DELETE' }, token),
  analytics: (token: string) => request<AnalyticsResponse>('/analytics', {}, token),
  predict: (token: string, body: Record<string, unknown>) =>
    request<PredictionEnvelope>('/predict', { method: 'POST', body: JSON.stringify(body) }, token),
  submitReport: (token: string, body: Record<string, unknown>) =>
    request('/syndromic-report', { method: 'POST', body: JSON.stringify(body) }, token),
  sensorUpload: (token: string, body: Record<string, unknown>) =>
    request<PredictionEnvelope>('/sensor-upload', { method: 'POST', body: JSON.stringify(body) }, token),
}
