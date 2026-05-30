import type { ReactNode } from 'react'

import { cn } from '../../lib/utils'

export function Badge({
  tone,
  children,
}: {
  tone: 'safe' | 'moderate' | 'high' | 'alert'
  children: ReactNode
}) {
  const styles = {
    safe: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    moderate: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    high: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    alert: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  }

  return <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', styles[tone])}>{children}</span>
}
