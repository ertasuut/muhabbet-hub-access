'use client'

import { ChevronDown, Hash, Headphones, HeadphoneOff, Mic, MicOff, PhoneOff, Settings, Signal, Users, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { directMessages, ME_ID, servers, users } from '@/lib/data'
import { useChat } from './store'
import { UserAvatar } from './user-avatar'

function ServerChannels({ serverId }: { serverId: string }) {
  const { view, openChannel, voice, joinVoice } = useChat()
  const server = servers.find((s) => s.id === serverId)!
  const categories = [...new Set(server.channels.map((c) => c.category))]

  return (
    <>
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4 shadow-sm">
        <h2 className="truncate font-bold">{server.name}</h2>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </header>
      <div className="flex-1 overflow-y-auto px-2 py-3">
        {categories.map((category) => (
          <section key={category} className="mb-4" aria-label={category}>
            <h3 className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{category}</h3>
            <ul className="flex flex-col gap-0.5">
              {server.channels
                .filter((c) => c.category === category)
                .map((channel) => {
                  const active = view.kind === 'channel' && view.channelId === channel.id && view.serverId === serverId
                  const Icon = channel.type === 'text' ? Hash : Volume2
                  const inVoice = voice?.serverId === serverId && voice.channelId === channel.id
                  const occupants = [...(channel.voiceMembers ?? []), ...(inVoice ? [ME_ID] : [])]
                  return (
                    <li key={channel.id}>
                      <button
                        type="button"
                        onClick={() => {
                          if (channel.type === 'voice') joinVoice(serverId, channel.id)
                          openChannel(serverId, channel.id)
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-[15px] transition-colors',
                          active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                        )}
                      >
                        <Icon className="size-5 shrink-0 opacity-70" aria-hidden="true" />
                        <span className="truncate font-medium">{channel.name}</span>
                      </button>
                      {channel.type === 'voice' && occupants.length > 0 && (
                        <ul className="ml-7 mt-0.5 flex flex-col gap-0.5 pb-1" aria-label={`${channel.name} odasındakiler`}>
                          {occupants.map((uid) => (
                            <li key={uid} className="flex items-center gap-2 rounded px-2 py-1 text-sm text-muted-foreground">
                              <UserAvatar user={users[uid]} size="sm" showStatus={false} />
                              <span className="truncate">{users[uid].name}</span>
                              {uid === ME_ID && voice?.muted && <MicOff className="ml-auto size-3.5" aria-label="Sessizde" />}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

function DirectMessageList() {
  const { view, openHome, openDm } = useChat()
  return (
    <>
      <div className="flex h-12 shrink-0 items-center border-b border-border px-2.5 shadow-sm">
        <span className="w-full rounded-md bg-rail px-2 py-1.5 text-sm text-muted-foreground">Sohbet bul ya da başlat</span>
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-3">
        <button
          type="button"
          onClick={openHome}
          aria-current={view.kind === 'home' ? 'page' : undefined}
          className={cn(
            'mb-4 flex w-full items-center gap-3 rounded-md px-2 py-2.5 font-medium transition-colors',
            view.kind === 'home' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <Users className="size-5" aria-hidden="true" />
          Arkadaşlar
        </button>
        <h3 className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Özel Mesajlar</h3>
        <ul className="flex flex-col gap-0.5">
          {directMessages.map((dm) => {
            const user = users[dm.userId]
            const active = view.kind === 'dm' && view.dmId === dm.id
            return (
              <li key={dm.id}>
                <button
                  type="button"
                  onClick={() => openDm(dm.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left transition-colors',
                    active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                  )}
                >
                  <UserAvatar user={user} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{user.name}</span>
                    {user.activity && <span className="block truncate text-xs text-muted-foreground">{user.activity}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}

function VoiceStatusBar() {
  const { voice, leaveVoice, openChannel } = useChat()
  if (!voice) return null
  const server = servers.find((s) => s.id === voice.serverId)!
  const channel = server.channels.find((c) => c.id === voice.channelId)!
  return (
    <div className="flex items-center gap-2 border-b border-border px-3 py-2">
      <button type="button" onClick={() => openChannel(server.id, channel.id)} className="min-w-0 flex-1 text-left">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-online">
          <Signal className="size-4" aria-hidden="true" />
          Sese bağlanıldı
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {channel.name} / {server.name}
        </span>
      </button>
      <button
        type="button"
        onClick={leaveVoice}
        aria-label="Bağlantıyı kes"
        className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <PhoneOff className="size-5" aria-hidden="true" />
      </button>
    </div>
  )
}

function UserPanel() {
  const { voice, toggleVoice } = useChat()
  const me = users[ME_ID]
  const muted = voice?.muted ?? false
  const deafened = voice?.deafened ?? false
  return (
    <div className="bg-panel">
      <VoiceStatusBar />
      <div className="flex items-center gap-2 px-2 py-2">
        <UserAvatar user={me} size="sm" ringClass="ring-panel" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight">{me.name}</p>
          <p className="truncate text-xs text-muted-foreground">@{me.handle}</p>
        </div>
        <button
          type="button"
          onClick={() => toggleVoice('muted')}
          aria-label={muted ? 'Mikrofonu aç' : 'Mikrofonu kapat'}
          aria-pressed={muted}
          className={cn('rounded-md p-1.5 hover:bg-accent', muted ? 'text-dnd' : 'text-muted-foreground')}
        >
          {muted ? <MicOff className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => toggleVoice('deafened')}
          aria-label={deafened ? 'Sesi aç' : 'Sağırlaştır'}
          aria-pressed={deafened}
          className={cn('rounded-md p-1.5 hover:bg-accent', deafened ? 'text-dnd' : 'text-muted-foreground')}
        >
          {deafened ? <HeadphoneOff className="size-5" aria-hidden="true" /> : <Headphones className="size-5" aria-hidden="true" />}
        </button>
        <button type="button" aria-label="Kullanıcı ayarları" className="rounded-md p-1.5 text-muted-foreground hover:bg-accent">
          <Settings className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function ChannelSidebar() {
  const { view } = useChat()
  return (
    <aside className="flex w-60 shrink-0 flex-col bg-sidebar" aria-label="Kanallar">
      {view.kind === 'channel' ? <ServerChannels serverId={view.serverId} /> : <DirectMessageList />}
      <UserPanel />
    </aside>
  )
}
