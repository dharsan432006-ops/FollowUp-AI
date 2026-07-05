import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  actions?: ReactNode
}

export function EmptyState({ icon, title, description, actions }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && <div className="mb-4 text-[#78716C] dark:text-[#A8A29E]">{icon}</div>}
      <h3 className="text-lg font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-1">{title}</h3>
      {description && <p className="text-sm text-[#78716C] dark:text-[#A8A29E] max-w-sm mb-6">{description}</p>}
      {actions && <div className="flex gap-3">{actions}</div>}
    </div>
  )
}
