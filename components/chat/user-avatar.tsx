import { cn } from '@/lib/utils'
import { statusLabel, type User } from '@/lib/data'

const statusColor = {
  online: 'bg-online',
  idle: 'bg-idle',
  dnd: 'bg-dnd',
  offline: 'bg-offline',
} as const

export function UserAvatar({
  user,
  size = 'md',
  showStatus = true,
  ringClass = 'ring-sidebar',
}: {
  user: User
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showStatus?: boolean
  ringClass?: string
}) {
  const dims = {
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-12 text-base',
    xl: 'size-20 text-2xl',
  }[size]
  const dot = size === 'xl' ? 'size-5 ring-4' : 'size-3.5 ring-[3px]'

  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={cn('flex items-center justify-center rounded-full font-semibold text-white', dims)}
        style={{ backgroundColor: user.color }}
        aria-hidden="true"
      >
        {user.name.charAt(0).toLocaleUpperCase('tr-TR')}
      </span>
      {showStatus && (
        <span
          className={cn('absolute -bottom-0.5 -right-0.5 rounded-full', dot, ringClass, statusColor[user.status])}
          role="img"
          aria-label={statusLabel[user.status]}
        />
      )}
    </span>
  )
}
