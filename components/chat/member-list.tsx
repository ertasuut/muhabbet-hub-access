'use client'

import type { Server, UserProfile } from '@/lib/types'
import { useUsers } from './store'
import { UserAvatar } from './user-avatar'

function Group({ title, members }: { title: string; members: UserProfile[] }) {
  if (members.length === 0) return null
  return (
    <section className="mb-5" aria-label={title}>
      <h3 className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {title} — {members.length}
      </h3>
      <ul className="flex flex-col gap-0.5">
        {members.map((u) => (
          <li
            key={u.id}
            className={`flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent/60 ${u.status === 'offline' ? 'opacity-50' : ''}`}
          >
            <UserAvatar user={u} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium" style={{ color: u.status === 'offline' ? undefined : u.color }}>
                {u.name}
              </span>
              {u.activity && <span className="block truncate text-xs text-muted-foreground">{u.activity}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function MemberList({ server }: { server: Server }) {
  const users = useUsers(server.members)
  const members = server.members.map((id) => users[id]).filter(Boolean)
  const owner = members.filter((m) => m.id === server.ownerId)
  const online = members.filter((m) => m.id !== server.ownerId && m.status !== 'offline')
  const offline = members.filter((m) => m.id !== server.ownerId && m.status === 'offline')
  return (
    <aside className="hidden w-60 shrink-0 overflow-y-auto bg-sidebar px-2 py-5 lg:block" aria-label="Üyeler">
      <Group title="Kurucu" members={owner} />
      <Group title="Çevrimiçi" members={online} />
      <Group title="Çevrimdışı" members={offline} />
    </aside>
  )
}
