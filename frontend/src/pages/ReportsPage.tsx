import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useSession } from '../app/session'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input, Select, Textarea } from '../components/ui/field'
import { api } from '../lib/api'
import { loadQueuedReports, saveQueuedReports } from '../lib/storage'
import type { ReportItem } from '../types'

const schema = z.object({
  village_id: z.coerce.number(),
  diarrhea_cases: z.coerce.number().min(0),
  fever_cases: z.coerce.number().min(0),
  vomiting_cases: z.coerce.number().min(0),
  water_source_details: z.string().min(2),
  location_hint: z.string().min(2),
  notes: z.string().min(2),
})

type FormValues = z.infer<typeof schema>

function exportCsv(rows: ReportItem[]) {
  const header = ['Village', 'Reporter', 'Diarrhea', 'Fever', 'Vomiting', 'Reported At']
  const body = rows.map((row) => [row.village_name, row.reporter_name ?? 'N/A', row.diarrhea_cases, row.fever_cases, row.vomiting_cases, row.reported_at].join(','))
  const blob = new Blob([[header.join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'jalrakshak-reports.csv'
  link.click()
}

export function ReportsPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const client = useQueryClient()
  const villagesQuery = useQuery({ queryKey: ['villages'], queryFn: () => api.villages(token) })
  const dashboardQuery = useQuery({ queryKey: ['dashboard'], queryFn: () => api.dashboard(token) })
  const form = useForm<FormValues>({
    defaultValues: { village_id: 1, water_source_details: 'Handpump', location_hint: 'Ward 1', notes: 'Symptoms cluster from field visit.' },
  })

  const submitMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (!navigator.onLine) {
        const queued = loadQueuedReports<FormValues>()
        saveQueuedReports([...queued, values])
        return { queued: true }
      }
        return api.submitReport(token, schema.parse(values) as unknown as Record<string, unknown>)
    },
    onSuccess: () => {
      form.reset()
      void client.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">ASHA Syndromic Reporting</h2>
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => submitMutation.mutate(values))}>
          <div>
            <label className="mb-2 block text-sm font-medium">Village</label>
            <Select {...form.register('village_id')}>
              {villagesQuery.data?.map((village) => (
                <option key={village.id} value={village.id}>
                  {village.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="mb-2 block text-sm font-medium">Diarrhea</label><Input type="number" {...form.register('diarrhea_cases')} /></div>
            <div><label className="mb-2 block text-sm font-medium">Fever</label><Input type="number" {...form.register('fever_cases')} /></div>
            <div><label className="mb-2 block text-sm font-medium">Vomiting</label><Input type="number" {...form.register('vomiting_cases')} /></div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Water source details</label>
            <Input {...form.register('water_source_details')} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Location</label>
            <Input {...form.register('location_hint')} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Notes</label>
            <Textarea {...form.register('notes')} />
          </div>
          <Button type="submit" className="w-full" disabled={submitMutation.isPending}>
            {navigator.onLine ? 'Submit Report' : 'Queue Report Offline'}
          </Button>
        </form>
      </Card>

      <Card>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Recent Field Reports</h2>
            <p className="text-sm text-muted-foreground">CSV export and print-ready PDF simulation supported</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => exportCsv(dashboardQuery.data?.recent_reports ?? [])}>Export CSV</Button>
            <Button variant="secondary" onClick={() => window.print()}>Print PDF</Button>
          </div>
        </div>
        <div className="space-y-3">
          {dashboardQuery.data?.recent_reports.map((report) => (
            <div key={report.id} className="rounded-2xl border border-border p-4">
              <p className="font-semibold">{report.village_name}</p>
              <p className="text-sm text-muted-foreground">{report.notes}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Cases: {report.diarrhea_cases + report.fever_cases + report.vomiting_cases}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
