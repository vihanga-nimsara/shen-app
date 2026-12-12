import type { LucideIcon } from 'lucide-react'
import { Search } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface StackedEmptyStateProps {
  icon?: LucideIcon
  title: string
  description: ReactNode
  actions?: ReactNode
  className?: string
}

/**
 * Stacked-card empty state (Kokonut UI's stacked-empty-state), rebuilt with
 * app classes because this project only ships Tailwind utilities.
 */
export function StackedEmptyState({
  icon: Icon = Search,
  title,
  description,
  actions,
  className
}: StackedEmptyStateProps) {
  return (
    <div className={cn('se', className)}>
      <div className="se-cards" aria-hidden="true">
        <div className="se-back se-back--left" />
        <div className="se-back se-back--right" />
        <div className="se-front">
          <div className="se-top">
            <span className="se-tile">
              <Icon size={16} strokeWidth={2.5} />
            </span>
            <span className="se-dots">
              <span className="se-dot" />
              <span className="se-dot" />
              <span className="se-dot" />
            </span>
          </div>
          <div className="se-lines">
            <span className="se-line se-line--long" />
            <span className="se-line se-line--short" />
          </div>
        </div>
      </div>
      <p className="se-title">{title}</p>
      <p className="se-desc">{description}</p>
      {actions ? <div className="se-actions">{actions}</div> : null}
    </div>
  )
}
