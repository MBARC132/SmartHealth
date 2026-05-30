import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { api } from '../lib/api'
import type { AuthResponse } from '../types'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input, Select } from '../components/ui/field'

const schema = z.object({
  full_name: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function LoginPage({ onAuthenticated }: { onAuthenticated: (auth: AuthResponse) => void }) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'admin@jalrakshak.in', password: 'Admin@123', role: 'Admin' },
  })

  const mode = form.watch('full_name') ? 'register' : 'login'
  const loginMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (mode === 'register') {
        return api.register({
          full_name: values.full_name ?? 'New User',
          email: values.email,
          password: values.password,
          role: values.role ?? 'Village Volunteer',
        })
      }
      return api.login({ email: values.email, password: values.password })
    },
    onSuccess: onAuthenticated,
  })

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#d9f99d,transparent_24%),linear-gradient(135deg,#eff6ff,#ecfeff_45%,#f8fafc)] px-4 py-10 dark:bg-[radial-gradient(circle_at_top,#0f766e,transparent_24%),linear-gradient(135deg,#020617,#082f49_45%,#0f172a)]">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col justify-between rounded-[36px] bg-slate-950 p-8 text-white shadow-panel">
          <div>
            <p className="font-display text-4xl font-bold">JalRakshak</p>
            <p className="mt-4 max-w-lg text-lg text-slate-300">
              Community-scale water quality intelligence, syndromic surveillance, and AI-driven early warnings for rural public health.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              'IoT-ready sensor ingestion',
              'ASHA worker offline reporting',
              'AI prediction and district escalation',
            ].map((item) => (
              <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </section>

        <Card className="rounded-[36px] border-white/50 p-8">
          <div className="mb-6">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-700 dark:text-sky-300">Secure Access</p>
            <h1 className="mt-3 font-display text-4xl font-bold">Sign in to the command dashboard</h1>
            <p className="mt-2 text-sm text-muted-foreground">Demo account is prefilled. Add a full name to switch into registration mode.</p>
          </div>

          <form className="space-y-4" onSubmit={form.handleSubmit((values) => loginMutation.mutate(values))}>
            <div>
              <label className="mb-2 block text-sm font-medium">Full name for registration</label>
              <Input placeholder="Leave empty to sign in" {...form.register('full_name')} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Email</label>
              <Input {...form.register('email')} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Password</label>
              <Input type="password" {...form.register('password')} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Role</label>
              <Select {...form.register('role')}>
                <option>Admin</option>
                <option>Health Worker (ASHA)</option>
                <option>District Officer</option>
                <option>Village Volunteer</option>
              </Select>
            </div>
            <Button className="w-full" type="submit" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Processing...' : mode === 'register' ? 'Register account' : 'Login'}
            </Button>
            {loginMutation.error ? (
              <p className="text-sm text-rose-600">{(loginMutation.error as Error).message}</p>
            ) : null}
          </form>
        </Card>
      </div>
    </div>
  )
}
