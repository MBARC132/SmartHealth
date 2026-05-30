import { useQuery } from '@tanstack/react-query'

import { useSession } from '../app/session'
import { Card } from '../components/ui/card'
import { api } from '../lib/api'

export function VillagesPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const villagesQuery = useQuery({ queryKey: ['villages'], queryFn: () => api.villages(token) })

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {villagesQuery.data?.map((village) => (
        <Card key={village.id}>
          <p className="font-display text-2xl font-bold">{village.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{village.district}, {village.state}</p>
          <div className="mt-4 space-y-2 text-sm">
            <p>Population: {village.population}</p>
            <p>Water source: {village.water_source}</p>
            <p>Connectivity: {village.connectivity_status}</p>
            <p>Coordinates: {village.latitude}, {village.longitude}</p>
          </div>
        </Card>
      ))}
    </div>
  )
}
