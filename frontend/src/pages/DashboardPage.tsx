import { useQuery } from '@tanstack/react-query'

import { ChartsPanel } from '../components/dashboard/charts-panel'
import { MapPanel } from '../components/dashboard/map-panel'
import { SummaryCards } from '../components/dashboard/summary-cards'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { useSession } from '../app/session'
import { api } from '../lib/api'
import { formatDate, formatPercent } from '../lib/utils'

export function DashboardPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const dashboardQuery = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.dashboard(token),
    refetchInterval: 15000,
  })
  const analyticsQuery = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.analytics(token),
    refetchInterval: 20000,
  })

  if (dashboardQuery.isLoading || analyticsQuery.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading surveillance dashboard...</p>
  }

  if (!dashboardQuery.data || !analyticsQuery.data) {
    return <p className="text-sm text-rose-600">Dashboard data unavailable.</p>
  }

  return (
    <div className="space-y-6">
      <SummaryCards metrics={dashboardQuery.data.metrics} />
      <ChartsPanel analytics={analyticsQuery.data} readings={dashboardQuery.data.recent_readings} />
      <MapPanel villages={dashboardQuery.data.villages} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-display text-xl font-bold">Active Alerts</h2>
          <div className="space-y-3">
            {dashboardQuery.data.active_alerts.map((alert) => (
              <div key={alert.id} className="rounded-2xl border border-border p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.village_name}</p>
                  </div>
                  <Badge tone={alert.level === 'Red' ? 'high' : alert.level === 'Amber' ? 'moderate' : 'safe'}>
                    {alert.level}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{alert.message}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-display text-xl font-bold">Recent Reports</h2>
          <div className="space-y-3">
            {dashboardQuery.data.recent_reports.map((report) => (
              <div key={report.id} className="rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{report.village_name}</p>
                    <p className="text-xs text-muted-foreground">{report.reporter_name ?? 'Field user'} • {formatDate(report.reported_at)}</p>
                  </div>
                  <Badge tone="alert">{report.diarrhea_cases + report.fever_cases + report.vomiting_cases} cases</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{report.notes}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-display text-xl font-bold">Latest AI Prediction History</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {dashboardQuery.data.prediction_history.map((prediction) => (
            <div key={prediction.id} className="rounded-2xl border border-border p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-semibold">{prediction.village_name}</p>
                <Badge tone={prediction.risk_classification === 'High' ? 'high' : prediction.risk_classification === 'Moderate' ? 'moderate' : 'safe'}>
                  {prediction.risk_classification}
                </Badge>
              </div>
              <p className="text-3xl font-bold">{prediction.wqi_score}</p>
              <p className="mt-2 text-sm text-muted-foreground">Contamination probability: {formatPercent(prediction.contamination_probability)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
