'use client'

import { AtSign, Hash, Menu, Users, Volume2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { directMessages, servers, users } from '@/lib/data'
import { ChatProvider, useChat } from './store'
import { ServerRail } from './server-rail'
import { ChannelSidebar } from './channel-sidebar'
import { ChatView } from './chat-view'
import { MemberList } from './member-list'
import { VoiceRoom } from './voice-room'
import { FriendsHome } from './friends-home'

function MainHeader({
  icon: Icon,
  title,
  subtitle,
  canToggleMembers,
}: {
  icon: typeof Hash
  title: string
  subtitle?: string
  canToggleMembers?: boolean
}) {
  const { setMobileNavOpen, showMembers, toggleMembers } = useChat()
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 shadow-sm">
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Menüyü aç"
        className="rounded-md p-1 text-muted-foreground hover:text-foreground md:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h1 className="truncate font-bold">{title}</h1>
      {subtitle && (
        <>
          <span className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
          <p className="hidden truncate text-sm text-muted-foreground sm:block">{subtitle}</p>
        </>
      )}
      {canToggleMembers && (
        <button
          type="button"
          onClick={toggleMembers}
          aria-pressed={showMembers}
          aria-label="Üye listesini göster/gizle"
          className={cn(
            'ml-auto hidden rounded-md p-1 lg:block',
            showMembers ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Users className="size-5" aria-hidden="true" />
        </button>
      )}
    </header>
  )
}

function MainContent() {
  const { view, showMembers } = useChat()

  if (view.kind === 'home') {
    return (
      <main className="flex min-w-0 flex-1 flex-col bg-background">
        <MainHeader icon={Users} title="Arkadaşlar" />
        <FriendsHome />
      </main>
    )
  }

  if (view.kind === 'dm') {
    const dm = directMessages.find((d) => d.id === view.dmId)!
    const user = users[dm.userId]
    return (
      <main className="flex min-w-0 flex-1 flex-col bg-background">
        <MainHeader icon={AtSign} title={user.name} subtitle={user.activity} />
        <ChatView key={dm.id} conversationId={dm.id} title={user.name} kind="dm" />
      </main>
    )
  }

  const server = servers.find((s) => s.id === view.serverId)!
  const channel = server.channels.find((c) => c.id === view.channelId)!

  return (
    <>
      <main className="flex min-w-0 flex-1 flex-col bg-background">
        <MainHeader
          icon={channel.type === 'text' ? Hash : Volume2}
          title={channel.name}
          subtitle={channel.topic}
          canToggleMembers={channel.type === 'text'}
        />
        {channel.type === 'text' ? (
          <ChatView
            key={`${server.id}/${channel.id}`}
            conversationId={`${server.id}/${channel.id}`}
            title={channel.name}
            kind="channel"
          />
        ) : (
          <VoiceRoom serverId={server.id} channel={channel} />
        )}
      </main>
      {channel.type === 'text' && showMembers && <MemberList memberIds={server.members} />}
    </>
  )
}

function Shell() {
  const { mobileNavOpen, setMobileNavOpen } = useChat()
  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Menüyü kapat"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex transition-transform md:static md:translate-x-0',
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <ServerRail />
        <ChannelSidebar />
        {mobileNavOpen && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Menüyü kapat"
            className="absolute -right-11 top-2 rounded-md bg-panel p-1.5 md:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
      <MainContent />
    </div>
  )
}

export function AppShell() {
  return (
    <ChatProvider>
      <Shell />
    </ChatProvider>
  )
}
