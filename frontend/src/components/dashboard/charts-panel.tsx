import { CartesianGrid, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import type { AnalyticsResponse, SensorReading } from '../../types'
import { Card } from '../ui/card'

export function ChartsPanel({
  analytics,
  readings,
}: {
  analytics: AnalyticsResponse
  readings: SensorReading[]
}) {
  const sensorSeries = readings
    .slice()
    .reverse()
    .map((reading) => ({
      label: new Date(reading.recorded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      turbidity: reading.turbidity,
      tds: reading.tds,
      ph: reading.ph,
    }))

  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <Card>
        <div className="mb-5">
          <h2 className="font-display text-xl font-bold">Water Quality & Outbreak Trends</h2>
          <p className="text-sm text-muted-foreground">Weekly case load, WQI movement, and sensor behavior</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sensorSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="turbidity" stroke="#0ea5e9" strokeWidth={3} />
              <Line type="monotone" dataKey="tds" stroke="#22c55e" strokeWidth={3} />
              <Line type="monotone" dataKey="ph" stroke="#f97316" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <div className="mb-5">
          <h2 className="font-display text-xl font-bold">Contamination Frequency</h2>
          <p className="text-sm text-muted-foreground">Distribution of AI risk classifications</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={analytics.contamination_frequency}
                dataKey="value"
                nameKey="label"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={6}
                fill="#0ea5e9"
              />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
