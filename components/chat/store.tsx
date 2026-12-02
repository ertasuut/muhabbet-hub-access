'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { getDb } from '@/lib/firebase'
import { useAuth } from '@/components/auth/auth-provider'
import {
  initials,
  randomColor,
  toMillis,
  toProfile,
  type Channel,
  type DirectMessage,
  type Message,
  type Server,
  type UserProfile,
} from '@/lib/types'

export type View =
  | { kind: 'home' }
  | { kind: 'dm'; dmId: string }
  | { kind: 'channel'; serverId: string; channelId: string | null }

export type Conversation = { kind: 'channel'; serverId: string; channelId: string } | { kind: 'dm'; dmId: string }

type VoiceState = {
  serverId: string
  channelId: string
  serverName: string
  channelName: string
  muted: boolean
  deafened: boolean
  camera: boolean
} | null

type ChatContextValue = {
  me: UserProfile
  view: View
  openHome: () => void
  openDm: (dmId: string) => void
  openServer: (serverId: string) => void
  openChannel: (serverId: string, channelId: string) => void
  servers: Server[]
  serversLoaded: boolean
  channels: Channel[]
  dms: DirectMessage[]
  users: Record<string, UserProfile>
  ensureUsers: (ids: string[]) => void
  sendMessage: (conversation: Conversation, content: string) => Promise<void>
  deleteMessage: (conversation: Conversation, messageId: string) => Promise<void>
  createServer: (name: string) => Promise<void>
  joinServer: (code: string) => Promise<void>
  createChannel: (serverId: string, name: string, type: Channel['type']) => Promise<void>
  startDm: (handle: string) => Promise<void>
  voice: VoiceState
  joinVoice: (server: Server, channel: Channel) => Promise<void>
  leaveVoice: () => Promise<void>
  toggleVoice: (key: 'muted' | 'deafened' | 'camera') => void
  mobileNavOpen: boolean
  setMobileNavOpen: (open: boolean) => void
  showMembers: boolean
  toggleMembers: () => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

export function messagesPath(c: Conversation) {
  return c.kind === 'channel' ? `servers/${c.serverId}/channels/${c.channelId}/messages` : `dms/${c.dmId}/messages`
}

export function dmPartner(dm: DirectMessage, myId: string) {
  return dm.members.find((m) => m !== myId) ?? myId
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth()
  const me = profile!
  const uid = me.id

  const [view, setView] = useState<View>({ kind: 'home' })
  const [servers, setServers] = useState<Server[]>([])
  const [serversLoaded, setServersLoaded] = useState(false)
  const [channelState, setChannelState] = useState<{ serverId: string | null; list: Channel[] }>({ serverId: null, list: [] })
  const [dms, setDms] = useState<DirectMessage[]>([])
  const [users, setUsers] = useState<Record<string, UserProfile>>({})
  const [voice, setVoice] = useState<VoiceState>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [showMembers, setShowMembers] = useState(true)
  const lastChannel = useRef<Record<string, string>>({})
  const userSubs = useRef(new Map<string, () => void>())
  const voiceRef = useRef<VoiceState>(null)
  voiceRef.current = voice

  useEffect(() => {
    const q = query(collection(getDb(), 'servers'), where('members', 'array-contains', uid))
    return onSnapshot(q, (snap) => {
      setServers(
        snap.docs
          .map((d) => {
            const data = d.data()
            return {
              id: d.id,
              name: data.name,
              short: data.short,
              color: data.color,
              ownerId: data.ownerId,
              members: data.members ?? [],
              createdAt: toMillis(data.createdAt),
            } satisfies Server
          })
          .sort((a, b) => a.createdAt - b.createdAt),
      )
      setServersLoaded(true)
    })
  }, [uid])

  useEffect(() => {
    const q = query(collection(getDb(), 'dms'), where('members', 'array-contains', uid))
    return onSnapshot(q, (snap) => {
      setDms(
        snap.docs
          .map((d) => ({ id: d.id, members: d.data().members ?? [], updatedAt: toMillis(d.data().updatedAt) }))
          .sort((a, b) => b.updatedAt - a.updatedAt),
      )
    })
  }, [uid])

  const activeServerId = view.kind === 'channel' ? view.serverId : null

  useEffect(() => {
    if (!activeServerId) return
    return onSnapshot(collection(getDb(), 'servers', activeServerId, 'channels'), (snap) => {
      setChannelState({
        serverId: activeServerId,
        list: snap.docs
          .map((d) => {
            const data = d.data()
            return {
              id: d.id,
              name: data.name,
              type: data.type,
              category: data.category ?? (data.type === 'voice' ? 'Sesli Odalar' : 'Sohbet'),
              topic: data.topic || undefined,
              voiceMembers: data.voiceMembers ?? [],
              createdAt: toMillis(data.createdAt),
            } satisfies Channel
          })
          .sort((a, b) => a.createdAt - b.createdAt),
      })
    })
  }, [activeServerId])

  const channels = useMemo(
    () => (channelState.serverId === activeServerId ? channelState.list : []),
    [channelState, activeServerId],
  )

  useEffect(() => {
    if (view.kind !== 'channel' || channelState.serverId !== view.serverId) return
    if (view.channelId && channels.some((c) => c.id === view.channelId)) return
    const first = channels.find((c) => c.type === 'text') ?? channels[0]
    if (first) {
      lastChannel.current[view.serverId] = first.id
      setView({ kind: 'channel', serverId: view.serverId, channelId: first.id })
    }
  }, [view, channels, channelState.serverId])

  const ensureUsers = useCallback((ids: string[]) => {
    for (const id of ids) {
      if (!id || userSubs.current.has(id)) continue
      userSubs.current.set(
        id,
        onSnapshot(doc(getDb(), 'users', id), (snap) => {
          if (snap.exists()) setUsers((prev) => ({ ...prev, [id]: toProfile(snap.id, snap.data()) }))
        }),
      )
    }
  }, [])

  useEffect(() => {
    const subs = userSubs.current
    return () => {
      subs.forEach((unsub) => unsub())
      subs.clear()
    }
  }, [])

  const openHome = useCallback(() => {
    setView({ kind: 'home' })
    setMobileNavOpen(false)
  }, [])

  const openDm = useCallback((dmId: string) => {
    setView({ kind: 'dm', dmId })
    setMobileNavOpen(false)
  }, [])

  const openChannel = useCallback((serverId: string, channelId: string) => {
    lastChannel.current[serverId] = channelId
    setView({ kind: 'channel', serverId, channelId })
    setMobileNavOpen(false)
  }, [])

  const openServer = useCallback((serverId: string) => {
    setView({ kind: 'channel', serverId, channelId: lastChannel.current[serverId] ?? null })
  }, [])

  const sendMessage = useCallback(
    async (conversation: Conversation, content: string) => {
      const text = content.trim().slice(0, 2000)
      if (!text) return
      const db = getDb()
      await addDoc(collection(db, messagesPath(conversation)), { authorId: uid, content: text, ts: serverTimestamp() })
      if (conversation.kind === 'dm') {
        await updateDoc(doc(db, 'dms', conversation.dmId), { updatedAt: serverTimestamp() }).catch(() => {})
      }
    },
    [uid],
  )

  const deleteMessage = useCallback(async (conversation: Conversation, messageId: string) => {
    await deleteDoc(doc(getDb(), messagesPath(conversation), messageId))
  }, [])

  const createServer = useCallback(
    async (name: string) => {
      const clean = name.trim()
      if (!clean || clean.length > 50) throw new Error('Sunucu adı 1-50 karakter olmalı.')
      const db = getDb()
      const serverRef = doc(collection(db, 'servers'))
      await setDoc(serverRef, {
        name: clean,
        short: initials(clean),
        color: randomColor(),
        ownerId: uid,
        members: [uid],
        createdAt: serverTimestamp(),
      })
      const batch = writeBatch(db)
      const genel = doc(collection(db, 'servers', serverRef.id, 'channels'))
      batch.set(genel, {
        name: 'genel',
        type: 'text',
        category: 'Sohbet',
        topic: 'Her şeyden biraz muhabbet',
        voiceMembers: [],
        createdAt: serverTimestamp(),
      })
      batch.set(doc(collection(db, 'servers', serverRef.id, 'channels')), {
        name: 'Salon',
        type: 'voice',
        category: 'Sesli Odalar',
        voiceMembers: [],
        createdAt: serverTimestamp(),
      })
      await batch.commit()
      lastChannel.current[serverRef.id] = genel.id
      setView({ kind: 'channel', serverId: serverRef.id, channelId: genel.id })
    },
    [uid],
  )

  const joinServer = useCallback(
    async (code: string) => {
      const id = code.trim()
      if (!id || id.includes('/')) throw new Error('Geçerli bir davet kodu gir.')
      try {
        await updateDoc(doc(getDb(), 'servers', id), { members: arrayUnion(uid) })
      } catch (err) {
        const c = (err as { code?: string }).code
        if (c === 'not-found' || c === 'permission-denied') throw new Error('Bu davet kodu geçersiz.')
        throw err
      }
      setView({ kind: 'channel', serverId: id, channelId: null })
    },
    [uid],
  )

  const createChannel = useCallback(async (serverId: string, name: string, type: Channel['type']) => {
    const clean = type === 'text' ? name.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, '-') : name.trim()
    if (!clean || clean.length > 40) throw new Error('Kanal adı 1-40 karakter olmalı.')
    const ref = await addDoc(collection(getDb(), 'servers', serverId, 'channels'), {
      name: clean,
      type,
      category: type === 'voice' ? 'Sesli Odalar' : 'Sohbet',
      voiceMembers: [],
      createdAt: serverTimestamp(),
    })
    if (type === 'text') {
      lastChannel.current[serverId] = ref.id
      setView({ kind: 'channel', serverId, channelId: ref.id })
    }
  }, [])

  const startDm = useCallback(
    async (handle: string) => {
      const clean = handle.trim().replace(/^@/, '').toLowerCase()
      if (!clean) throw new Error('Bir kullanıcı adı gir.')
      const db = getDb()
      const snap = await getDoc(doc(db, 'handles', clean))
      if (!snap.exists()) throw new Error('Bu kullanıcı adına sahip biri bulunamadı.')
      const other = snap.data().uid as string
      if (other === uid) throw new Error('Kendinle sohbet başlatamazsın.')
      const members = [uid, other].sort()
      const dmId = members.join('_')
      await setDoc(doc(db, 'dms', dmId), { members, updatedAt: serverTimestamp() }, { merge: true })
      setView({ kind: 'dm', dmId })
      setMobileNavOpen(false)
    },
    [uid],
  )

  const leaveVoice = useCallback(async () => {
    const current = voiceRef.current
    if (!current) return
    setVoice(null)
    await updateDoc(doc(getDb(), 'servers', current.serverId, 'channels', current.channelId), {
      voiceMembers: arrayRemove(uid),
    }).catch(() => {})
  }, [uid])

  const joinVoice = useCallback(
    async (server: Server, channel: Channel) => {
      const current = voiceRef.current
      if (current?.serverId === server.id && current.channelId === channel.id) return
      if (current) await leaveVoice()
      setVoice({
        serverId: server.id,
        channelId: channel.id,
        serverName: server.name,
        channelName: channel.name,
        muted: false,
        deafened: false,
        camera: false,
      })
      await updateDoc(doc(getDb(), 'servers', server.id, 'channels', channel.id), { voiceMembers: arrayUnion(uid) })
    },
    [uid, leaveVoice],
  )

  useEffect(() => {
    const onHide = () => {
      leaveVoice()
    }
    window.addEventListener('pagehide', onHide)
    return () => {
      window.removeEventListener('pagehide', onHide)
      leaveVoice()
    }
  }, [leaveVoice])

  const toggleVoice = useCallback((key: 'muted' | 'deafened' | 'camera') => {
    setVoice((v) => (v ? { ...v, [key]: !v[key] } : v))
  }, [])

  const toggleMembers = useCallback(() => setShowMembers((s) => !s), [])

  const value = useMemo(
    () => ({
      me,
      view,
      openHome,
      openDm,
      openServer,
      openChannel,
      servers,
      serversLoaded,
      channels,
      dms,
      users: { ...users, [me.id]: me },
      ensureUsers,
      sendMessage,
      deleteMessage,
      createServer,
      joinServer,
      createChannel,
      startDm,
      voice,
      joinVoice,
      leaveVoice,
      toggleVoice,
      mobileNavOpen,
      setMobileNavOpen,
      showMembers,
      toggleMembers,
    }),
    [me, view, openHome, openDm, openServer, openChannel, servers, serversLoaded, channels, dms, users, ensureUsers, sendMessage, deleteMessage, createServer, joinServer, createChannel, startDm, voice, joinVoice, leaveVoice, toggleVoice, mobileNavOpen, showMembers, toggleMembers],
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}

export function useUsers(ids: string[]) {
  const { users, ensureUsers } = useChat()
  const key = [...new Set(ids)].sort().join(',')
  useEffect(() => {
    if (key) ensureUsers(key.split(','))
  }, [key, ensureUsers])
  return users
}

export function useMessages(conversation: Conversation | null) {
  const path = conversation ? messagesPath(conversation) : null
  const [state, setState] = useState<{ path: string | null; list: Message[]; loaded: boolean }>({
    path: null,
    list: [],
    loaded: false,
  })

  useEffect(() => {
    if (!path) return
    const q = query(collection(getDb(), path), orderBy('ts'), limitToLast(200))
    return onSnapshot(
      q,
      (snap) => {
        setState({
          path,
          loaded: true,
          list: snap.docs.map((d) => {
            const data = d.data({ serverTimestamps: 'estimate' })
            return { id: d.id, authorId: data.authorId, content: data.content, ts: toMillis(data.ts) }
          }),
        })
      },
      () => setState({ path, list: [], loaded: true }),
    )
  }, [path])

  return state.path === path ? state : { path, list: [], loaded: false }
}
