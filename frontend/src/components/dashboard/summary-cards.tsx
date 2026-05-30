import type { DashboardMetric } from '../../types'
import { Badge } from '../ui/badge'
import { Card } from '../ui/card'

export function SummaryCards({ metrics }: { metrics: DashboardMetric[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.label} className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{metric.label}</p>
            <Badge tone={metric.tone as 'safe' | 'moderate' | 'high' | 'alert'}>{metric.trend}</Badge>
          </div>
          <p className="font-display text-4xl font-bold">{metric.value}</p>
        </Card>
      ))}
    </div>
  )
}
