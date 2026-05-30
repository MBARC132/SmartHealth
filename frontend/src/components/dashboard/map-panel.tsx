import { MapContainer, Circle, Popup, TileLayer } from 'react-leaflet'

import type { DashboardVillageCard } from '../../types'
import { Badge } from '../ui/badge'
import { Card } from '../ui/card'

export function MapPanel({ villages }: { villages: DashboardVillageCard[] }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-border px-6 py-5">
        <h2 className="font-display text-xl font-bold">Village Risk Heatmap</h2>
        <p className="text-sm text-muted-foreground">Leaflet-powered contamination and outbreak overview</p>
      </div>
      <div className="grid gap-0 lg:grid-cols-[1.6fr_0.9fr]">
        <div className="h-[420px]">
          <MapContainer center={[23.3, 80.9]} zoom={5} scrollWheelZoom className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {villages.map((entry) => {
              const color = entry.risk_level === 'High' ? '#ef4444' : entry.risk_level === 'Moderate' ? '#f59e0b' : '#10b981'
              return (
                <Circle
                  key={entry.village.id}
                  center={[entry.village.latitude, entry.village.longitude]}
                  radius={30000}
                  pathOptions={{ color, fillColor: color, fillOpacity: 0.25 }}
                >
                  <Popup>
                    <div className="space-y-1">
                      <p className="font-semibold">{entry.village.name}</p>
                      <p>WQI: {entry.latest_wqi}</p>
                      <p>Weekly cases: {entry.weekly_cases}</p>
                    </div>
                  </Popup>
                </Circle>
              )
            })}
          </MapContainer>
        </div>
        <div className="space-y-4 p-6">
          {villages.map((entry) => (
            <div key={entry.village.id} className="rounded-2xl border border-border p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{entry.village.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {entry.village.district}, {entry.village.state}
                  </p>
                </div>
                <Badge tone={entry.risk_level === 'High' ? 'high' : entry.risk_level === 'Moderate' ? 'moderate' : 'safe'}>
                  {entry.risk_level}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">Connectivity: {entry.village.connectivity_status}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
