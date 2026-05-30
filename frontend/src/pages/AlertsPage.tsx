import { useQuery } from '@tanstack/react-query'

import { useSession } from '../app/session'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { api } from '../lib/api'
import { formatDate } from '../lib/utils'

export function AlertsPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const alertsQuery = useQuery({ queryKey: ['alerts'], queryFn: () => api.alerts(token), refetchInterval: 15000 })

  return (
    <div className="space-y-4">
      {alertsQuery.data?.map((alert) => (
        <Card key={alert.id}>
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="font-display text-xl font-bold">{alert.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{alert.village_name} • {formatDate(alert.created_at)}</p>
              <p className="mt-3 text-sm text-muted-foreground">{alert.message}</p>
            </div>
            <div className="flex gap-2">
              <Badge tone={alert.level === 'Red' ? 'high' : alert.level === 'Amber' ? 'moderate' : 'safe'}>{alert.level}</Badge>
              <Badge tone="alert">{alert.sms_sent ? 'SMS sent' : 'Pending'}</Badge>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
