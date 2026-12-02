'use client'

import { useEffect, useRef, useState } from 'react'
import { Headphones, HeadphoneOff, Mic, MicOff, PhoneOff, Video, VideoOff, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Channel, Server, UserProfile } from '@/lib/types'
import { useChat, useUsers } from './store'
import { UserAvatar } from './user-avatar'

function SelfVideo({ enabled }: { enabled: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let stream: MediaStream | null = null
    let cancelled = false
    navigator.mediaDevices
      ?.getUserMedia({ video: true })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop())
        stream = s
        setError(null)
        if (videoRef.current) videoRef.current.srcObject = s
      })
      .catch(() => setError('Kameraya erişilemedi'))
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [enabled])

  if (!enabled) return null
  if (error) return <p className="absolute inset-x-0 top-3 text-center text-xs text-muted-foreground">{error}</p>
  return <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 size-full -scale-x-100 object-cover" />
}

function Tile({ user, isMe, muted, camera }: { user?: UserProfile; isMe: boolean; muted: boolean; camera: boolean }) {
  return (
    <li className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-panel">
      {isMe && <SelfVideo enabled={camera} />}
      <UserAvatar user={user} size="xl" showStatus={false} />
      <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-background/80 px-2 py-1 text-xs font-medium backdrop-blur">
        {muted && <MicOff className="size-3.5 text-dnd" aria-label="Sessizde" />}
        {user?.name ?? '...'}
        {isMe && ' (Sen)'}
      </span>
    </li>
  )
}

export function VoiceRoom({ server, channel }: { server: Server; channel: Channel }) {
  const { me, voice, joinVoice, leaveVoice, toggleVoice } = useChat()
  const users = useUsers(channel.voiceMembers)
  const joined = voice?.serverId === server.id && voice.channelId === channel.id
  const participants = channel.voiceMembers
  const [joinError, setJoinError] = useState<string | null>(null)

  if (!joined) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-accent">
          <Volume2 className="size-10" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold">{channel.name}</h2>
          <p className="mt-1 text-muted-foreground">
            {participants.length > 0 ? `${participants.length} kişi şu an burada` : 'Şu an kimse yok. İlk katılan sen ol!'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setJoinError(null)
            joinVoice(server, channel).catch(() => setJoinError('Odaya katılılamadı.'))
          }}
          className="rounded-full bg-online px-6 py-2.5 font-semibold text-background hover:opacity-90"
        >
          Sese katıl
        </button>
        {joinError && (
          <p role="alert" className="text-sm text-dnd">
            {joinError}
          </p>
        )}
      </div>
    )
  }

  const controlClass = 'flex size-12 items-center justify-center rounded-full transition-colors'

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-rail">
      <ul className="grid flex-1 auto-rows-min content-center gap-3 overflow-y-auto p-4 sm:grid-cols-2" aria-label="Katılımcılar">
        {participants.map((uid) => (
          <Tile
            key={uid}
            user={users[uid]}
            isMe={uid === me.id}
            muted={uid === me.id && voice.muted}
            camera={uid === me.id && voice.camera}
          />
        ))}
      </ul>
      <div className="flex items-center justify-center gap-3 p-4" role="toolbar" aria-label="Arama kontrolleri">
        <button
          type="button"
          onClick={() => toggleVoice('camera')}
          aria-pressed={voice.camera}
          aria-label={voice.camera ? 'Kamerayı kapat' : 'Kamerayı aç'}
          className={cn(controlClass, voice.camera ? 'bg-foreground text-background' : 'bg-panel hover:bg-accent')}
        >
          {voice.camera ? <Video className="size-5" aria-hidden="true" /> : <VideoOff className="size-5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => toggleVoice('muted')}
          aria-pressed={voice.muted}
          aria-label={voice.muted ? 'Mikrofonu aç' : 'Mikrofonu kapat'}
          className={cn(controlClass, voice.muted ? 'bg-dnd text-white' : 'bg-panel hover:bg-accent')}
        >
          {voice.muted ? <MicOff className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => toggleVoice('deafened')}
          aria-pressed={voice.deafened}
          aria-label={voice.deafened ? 'Sesi aç' : 'Sağırlaştır'}
          className={cn(controlClass, voice.deafened ? 'bg-dnd text-white' : 'bg-panel hover:bg-accent')}
        >
          {voice.deafened ? <HeadphoneOff className="size-5" aria-hidden="true" /> : <Headphones className="size-5" aria-hidden="true" />}
        </button>
        <button type="button" onClick={leaveVoice} aria-label="Ayrıl" className={cn(controlClass, 'bg-dnd text-white hover:opacity-90')}>
          <PhoneOff className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
