import { useQuery } from '@tanstack/react-query'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { useSession } from '../app/session'
import { Card } from '../components/ui/card'
import { api } from '../lib/api'
import { formatDate } from '../lib/utils'

export function AnalyticsPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const analyticsQuery = useQuery({ queryKey: ['analytics'], queryFn: () => api.analytics(token), refetchInterval: 20000 })

  if (!analyticsQuery.data) {
    return <p className="text-sm text-muted-foreground">Loading analytics...</p>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-display text-xl font-bold">Weekly Outbreaks</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsQuery.data.weekly_outbreaks}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0ea5e9" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 font-display text-xl font-bold">Seasonal Pattern Proxy</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsQuery.data.seasonal_patterns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#22c55e" fill="#bbf7d0" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-display text-xl font-bold">Outbreak Detection Logs</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th className="pb-3">Village</th>
                <th className="pb-3">Moving Avg</th>
                <th className="pb-3">Std Dev</th>
                <th className="pb-3">CUSUM</th>
                <th className="pb-3">Risk</th>
                <th className="pb-3">Logged</th>
              </tr>
            </thead>
            <tbody>
              {analyticsQuery.data.outbreak_logs.map((log) => (
                <tr key={log.id} className="border-t border-border">
                  <td className="py-3">{log.village_name}</td>
                  <td className="py-3">{log.moving_average}</td>
                  <td className="py-3">{log.standard_deviation}</td>
                  <td className="py-3">{log.cusum_score}</td>
                  <td className="py-3">{log.risk_label}</td>
                  <td className="py-3">{formatDate(log.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
