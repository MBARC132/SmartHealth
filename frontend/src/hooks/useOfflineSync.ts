import { useEffect } from 'react'

import { api } from '../lib/api'
import { loadQueuedReports, saveQueuedReports } from '../lib/storage'

export interface OfflineReportPayload {
  village_id: number
  diarrhea_cases: number
  fever_cases: number
  vomiting_cases: number
  water_source_details: string
  location_hint: string
  notes: string
}

export function useOfflineSync(token?: string) {
  useEffect(() => {
    if (!token) return

    const sync = async () => {
      if (!navigator.onLine) return
      const queue = loadQueuedReports<OfflineReportPayload>()
      if (!queue.length) return

      const remaining: OfflineReportPayload[] = []
      for (const report of queue) {
        try {
          await api.submitReport(token, report as unknown as Record<string, unknown>)
        } catch {
          remaining.push(report)
        }
      }
      saveQueuedReports(remaining)
    }

    void sync()
    window.addEventListener('online', sync)
    return () => window.removeEventListener('online', sync)
  }, [token])
}
