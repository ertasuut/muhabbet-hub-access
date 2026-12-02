'use client'

import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { directMessages, ME_ID, statusLabel, users } from '@/lib/data'
import { useChat } from './store'
import { UserAvatar } from './user-avatar'

const tabs = [
  { id: 'online', label: 'Çevrimiçi' },
  { id: 'all', label: 'Tümü' },
] as const

export function FriendsHome() {
  const { openDm } = useChat()
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('online')
  const friends = Object.values(users).filter((u) => u.id !== ME_ID && (tab === 'all' || u.status !== 'offline'))

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex gap-2 border-b border-border px-4 py-3" role="tablist" aria-label="Arkadaş filtresi">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-md px-3 py-1 text-sm font-medium transition-colors',
              tab === t.id ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
        <button type="button" className="ml-auto rounded-md bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
          Arkadaş ekle
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {tab === 'online' ? 'Çevrimiçi' : 'Tüm arkadaşlar'} — {friends.length}
        </h2>
        <ul className="flex flex-col">
          {friends.map((u) => {
            const dm = directMessages.find((d) => d.userId === u.id)
            return (
              <li key={u.id} className="group flex items-center gap-3 border-t border-border py-3 first:border-t-0">
                <UserAvatar user={u} ringClass="ring-background" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {u.name} <span className="text-sm font-normal text-muted-foreground">@{u.handle}</span>
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{u.activity ?? statusLabel[u.status]}</p>
                </div>
                {dm && (
                  <button
                    type="button"
                    onClick={() => openDm(dm.id)}
                    aria-label={`${u.name} ile mesajlaş`}
                    className="rounded-full bg-sidebar p-2.5 text-muted-foreground hover:text-foreground"
                  >
                    <MessageCircle className="size-5" aria-hidden="true" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
