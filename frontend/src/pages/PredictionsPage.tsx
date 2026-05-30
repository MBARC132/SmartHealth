import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useSession } from '../app/session'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input, Select } from '../components/ui/field'
import { api } from '../lib/api'
import { formatDate, formatPercent } from '../lib/utils'

const schema = z.object({
  village_id: z.coerce.number(),
  pH: z.coerce.number(),
  turbidity: z.coerce.number(),
  TDS: z.coerce.number(),
  temperature: z.coerce.number(),
  DO: z.coerce.number(),
  BOD: z.coerce.number(),
  COD: z.coerce.number(),
  nitrate: z.coerce.number(),
  phosphate: z.coerce.number(),
  conductivity: z.coerce.number(),
  fecal_coliform: z.coerce.number(),
})

export function PredictionsPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const villagesQuery = useQuery({ queryKey: ['villages'], queryFn: () => api.villages(token) })
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      village_id: 1,
      pH: 7.2,
      turbidity: 5.8,
      TDS: 290,
      temperature: 26.2,
      DO: 7.6,
      BOD: 3.4,
      COD: 19,
      nitrate: 11,
      phosphate: 1.1,
      conductivity: 330,
      fecal_coliform: 38,
    },
  })
  const mutation = useMutation({ mutationFn: (values: z.infer<typeof schema>) => api.predict(token, values) })

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">AI WQI Prediction Console</h2>
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <div><label className="mb-2 block text-sm font-medium">Village</label><Select {...form.register('village_id')}>{villagesQuery.data?.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</Select></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {['pH', 'turbidity', 'TDS', 'temperature', 'DO', 'BOD', 'COD', 'nitrate', 'phosphate', 'conductivity', 'fecal_coliform'].map((field) => (
              <div key={field}>
                <label className="mb-2 block text-sm font-medium">{field}</label>
                <Input type="number" step="0.1" {...form.register(field as keyof z.infer<typeof schema>)} />
              </div>
            ))}
          </div>
          <Button type="submit" className="w-full">Run Prediction</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">Prediction Output</h2>
        {mutation.data ? (
          <div className="space-y-4">
            <div className="rounded-3xl border border-border bg-gradient-to-r from-sky-50 to-emerald-50 p-6 dark:from-sky-950/40 dark:to-emerald-950/40">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-semibold">{mutation.data.latest_prediction.village_name}</p>
                <Badge tone={mutation.data.latest_prediction.risk_classification === 'High' ? 'high' : mutation.data.latest_prediction.risk_classification === 'Moderate' ? 'moderate' : 'safe'}>
                  {mutation.data.latest_prediction.risk_classification}
                </Badge>
              </div>
              <p className="font-display text-5xl font-bold">{mutation.data.latest_prediction.wqi_score}</p>
              <p className="mt-2 text-sm text-muted-foreground">Contamination probability: {formatPercent(mutation.data.latest_prediction.contamination_probability)}</p>
              <p className="mt-4 text-sm">{mutation.data.latest_prediction.recommended_action}</p>
            </div>
            <div className="space-y-3">
              {mutation.data.history.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{entry.model_name}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(entry.created_at)}</p>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">WQI {entry.wqi_score} • {entry.risk_classification}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Run the model to see live output and history.</p>
        )}
      </Card>
    </div>
  )
}
