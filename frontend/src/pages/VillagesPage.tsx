import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useSession } from '../app/session'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input, Select } from '../components/ui/field'
import { api } from '../lib/api'
import type { Village, VillagePayload } from '../types'

const schema = z.object({
  name: z.string().min(2),
  district: z.string().min(2),
  state: z.string().min(2),
  population: z.coerce.number().min(0),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  water_source: z.string().min(2),
  connectivity_status: z.string().min(2),
})

type FormValues = z.infer<typeof schema>

const defaultValues: FormValues = {
  name: '',
  district: '',
  state: '',
  population: 0,
  latitude: 0,
  longitude: 0,
  water_source: 'Handpump',
  connectivity_status: 'Intermittent',
}

export function VillagesPage() {
  const { auth } = useSession()
  const token = auth?.access_token ?? ''
  const isAdmin = auth?.user.role === 'Admin'
  const queryClient = useQueryClient()
  const villagesQuery = useQuery({ queryKey: ['villages'], queryFn: () => api.villages(token) })
  const [editingVillage, setEditingVillage] = useState<Village | null>(null)
  const form = useForm<FormValues>({
    defaultValues,
  })

  const createMutation = useMutation({
    mutationFn: (values: VillagePayload) => api.createVillage(token, values),
    onSuccess: () => {
      form.reset(defaultValues)
      void queryClient.invalidateQueries({ queryKey: ['villages'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ villageId, values }: { villageId: number; values: VillagePayload }) =>
      api.updateVillage(token, villageId, values),
    onSuccess: () => {
      form.reset(defaultValues)
      setEditingVillage(null)
      void queryClient.invalidateQueries({ queryKey: ['villages'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (villageId: number) => api.deleteVillage(token, villageId),
    onSuccess: (_, villageId) => {
      if (editingVillage?.id === villageId) {
        clearForm()
      }
      void queryClient.invalidateQueries({ queryKey: ['villages'] })
    },
  })

  function populateForm(village: Village) {
    setEditingVillage(village)
    form.reset({
      name: village.name,
      district: village.district,
      state: village.state,
      population: village.population,
      latitude: village.latitude,
      longitude: village.longitude,
      water_source: village.water_source,
      connectivity_status: village.connectivity_status,
    })
  }

  function clearForm() {
    setEditingVillage(null)
    form.reset(defaultValues)
  }

  function onSubmit(values: FormValues) {
    const payload = schema.parse(values)
    if (editingVillage) {
      updateMutation.mutate({ villageId: editingVillage.id, values: payload })
      return
    }
    createMutation.mutate(payload)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-2xl font-bold">Village Registry</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isAdmin ? 'Create, edit, and remove villages used across sensors, alerts, and reports.' : 'Village master data is view-only for your role.'}
            </p>
          </div>
          {editingVillage ? (
            <Button variant="outline" onClick={clearForm}>
              Cancel Edit
            </Button>
          ) : null}
        </div>

        {isAdmin ? (
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">Village name</label>
                <Input {...form.register('name')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">District</label>
                <Input {...form.register('district')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">State</label>
                <Input {...form.register('state')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Population</label>
                <Input type="number" {...form.register('population')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Latitude</label>
                <Input type="number" step="0.0001" {...form.register('latitude')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Longitude</label>
                <Input type="number" step="0.0001" {...form.register('longitude')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Water source</label>
                <Input {...form.register('water_source')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Connectivity</label>
                <Select {...form.register('connectivity_status')}>
                  <option>Intermittent</option>
                  <option>Low bandwidth</option>
                  <option>Offline-ready</option>
                  <option>Stable</option>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingVillage ? 'Update Village' : 'Add Village'}
            </Button>
            {createMutation.error ? <p className="text-sm text-rose-600">{(createMutation.error as Error).message}</p> : null}
            {updateMutation.error ? <p className="text-sm text-rose-600">{(updateMutation.error as Error).message}</p> : null}
          </form>
        ) : (
          <div className="rounded-2xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
            Only Admin users can modify villages. You can still inspect all configured locations on the right.
          </div>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {villagesQuery.data?.map((village) => (
          <Card key={village.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl font-bold">{village.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{village.district}, {village.state}</p>
              </div>
              {isAdmin ? (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => populateForm(village)}>
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => deleteMutation.mutate(village.id)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </Button>
                </div>
              ) : null}
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p>Population: {village.population}</p>
              <p>Water source: {village.water_source}</p>
              <p>Connectivity: {village.connectivity_status}</p>
              <p>Coordinates: {village.latitude}, {village.longitude}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
