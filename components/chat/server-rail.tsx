'use client'

import { Compass, MessageCircle, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { servers } from '@/lib/data'
import { useChat } from './store'

function RailButton({
  active,
  label,
  onClick,
  children,
  color,
}: {
  active?: boolean
  label: string
  onClick?: () => void
  children: React.ReactNode
  color?: string
}) {
  return (
    <div className="group relative flex w-full justify-center">
      <span
        className={cn(
          'absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full bg-foreground transition-all',
          active ? 'h-10' : 'h-0 group-hover:h-5',
        )}
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        title={label}
        className={cn(
          'flex size-12 items-center justify-center text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          active ? 'rounded-2xl text-white' : 'rounded-3xl bg-secondary text-foreground hover:rounded-2xl hover:text-white',
        )}
        style={active && color ? { backgroundColor: color } : undefined}
        onMouseEnter={(e) => color && !active && (e.currentTarget.style.backgroundColor = color)}
        onMouseLeave={(e) => color && !active && (e.currentTarget.style.backgroundColor = '')}
      >
        {children}
      </button>
    </div>
  )
}

export function ServerRail() {
  const { view, openHome, openServer } = useChat()

  return (
    <nav aria-label="Sunucular" className="flex w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-rail py-3">
      <RailButton active={view.kind !== 'channel'} label="Özel Mesajlar" onClick={openHome} color="#f97316">
        <MessageCircle className="size-6" aria-hidden="true" />
      </RailButton>
      <div className="h-0.5 w-8 rounded-full bg-border" aria-hidden="true" />
      {servers.map((server) => (
        <RailButton
          key={server.id}
          label={server.name}
          active={view.kind === 'channel' && view.serverId === server.id}
          onClick={() => openServer(server.id)}
          color={server.color}
        >
          {server.short}
        </RailButton>
      ))}
      <RailButton label="Sunucu ekle" color="#16a34a">
        <Plus className="size-6" aria-hidden="true" />
      </RailButton>
      <RailButton label="Sunucuları keşfet" color="#16a34a">
        <Compass className="size-6" aria-hidden="true" />
      </RailButton>
    </nav>
  )
}
