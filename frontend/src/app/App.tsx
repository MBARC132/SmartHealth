import 'leaflet/dist/leaflet.css'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { useOfflineSync } from '../hooks/useOfflineSync'
import { loadAuth, saveAuth } from '../lib/storage'
import { AppShell } from '../components/layout/app-shell'
import { SessionContext } from './session'
import { AlertsPage } from '../pages/AlertsPage'
import { AnalyticsPage } from '../pages/AnalyticsPage'
import { DashboardPage } from '../pages/DashboardPage'
import { LoginPage } from '../pages/LoginPage'
import { PredictionsPage } from '../pages/PredictionsPage'
import { ReportsPage } from '../pages/ReportsPage'
import { SensorsPage } from '../pages/SensorsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { VillagesPage } from '../pages/VillagesPage'
import type { AuthResponse } from '../types'

const queryClient = new QueryClient()

function ProtectedApp() {
  const [auth, setAuthState] = useState<AuthResponse | null>(() => loadAuth())
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const setAuth = (value: AuthResponse | null) => {
    setAuthState(value)
    saveAuth(value)
  }

  useOfflineSync(auth?.access_token)

  const sessionValue = useMemo(() => ({ auth, setAuth }), [auth])

  if (!auth) {
    return <LoginPage onAuthenticated={setAuth} />
  }

  return (
    <SessionContext.Provider value={sessionValue}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppShell
                user={auth.user}
                darkMode={darkMode}
                onToggleTheme={() => setDarkMode((value) => !value)}
                onLogout={() => setAuth(null)}
              />
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="villages" element={<VillagesPage />} />
            <Route path="sensors" element={<SensorsPage />} />
            <Route path="predictions" element={<PredictionsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SessionContext.Provider>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ProtectedApp />
    </QueryClientProvider>
  )
}
