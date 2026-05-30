import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

type FieldProps = InputHTMLAttributes<HTMLInputElement>

export function Input({ className, ...props }: FieldProps) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none ring-0 transition placeholder:text-muted-foreground focus:border-sky-400',
        className,
      )}
      {...props}
    />
  )
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none transition focus:border-sky-400',
        className,
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'min-h-28 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-sky-400',
        className,
      )}
      {...props}
    />
  )
}
