import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useSession } from '../app/session'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input, Select } from '../components/ui/field'
import { api } from '../lib/api'
import { formatPercent } from '../lib/utils'

const schema = z.object({
  village_id: z.coerce.number(),
  ph: z.coerce.number(),
  turbidity: z.coerce.number(),
  tds: z.coerce.number(),
  temperature: z.coerce.number(),
})

export function SensorsPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const client = useQueryClient()
  const villagesQuery = useQuery({ queryKey: ['villages'], queryFn: () => api.villages(token) })
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { village_id: 1, ph: 7.1, turbidity: 4.2, tds: 280, temperature: 26.4 },
  })
  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof schema>) => api.sensorUpload(token, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">ESP32 / Arduino Simulation</h2>
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <div><label className="mb-2 block text-sm font-medium">Village</label><Select {...form.register('village_id')}>{villagesQuery.data?.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</Select></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-2 block text-sm font-medium">pH</label><Input type="number" step="0.1" {...form.register('ph')} /></div>
            <div><label className="mb-2 block text-sm font-medium">Turbidity</label><Input type="number" step="0.1" {...form.register('turbidity')} /></div>
            <div><label className="mb-2 block text-sm font-medium">TDS</label><Input type="number" {...form.register('tds')} /></div>
            <div><label className="mb-2 block text-sm font-medium">Temperature</label><Input type="number" step="0.1" {...form.register('temperature')} /></div>
          </div>
          <Button type="submit" className="w-full">Simulate Sensor Upload</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">Triggered Prediction</h2>
        {mutation.data ? (
          <div className="space-y-4">
            <div className="rounded-3xl bg-sky-50 p-5 dark:bg-sky-950/40">
              <p className="text-sm text-muted-foreground">{mutation.data.latest_prediction.village_name}</p>
              <p className="font-display text-5xl font-bold">{mutation.data.latest_prediction.wqi_score}</p>
              <p className="mt-2 text-sm text-muted-foreground">Contamination probability: {formatPercent(mutation.data.latest_prediction.contamination_probability)}</p>
            </div>
            <p className="text-sm">{mutation.data.latest_prediction.recommended_action}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Submit a simulated payload to view live AI-assisted assessment.</p>
        )}
      </Card>
    </div>
  )
}
