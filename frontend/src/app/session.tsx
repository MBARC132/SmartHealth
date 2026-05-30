import { createContext, useContext } from 'react'

import type { AuthResponse } from '../types'

export interface SessionContextValue {
  auth: AuthResponse | null
  setAuth: (value: AuthResponse | null) => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) {
    throw new Error('SessionContext missing')
  }
  return value
}
