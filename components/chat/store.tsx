'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { autoReplies, directMessages, ME_ID, seedMessages, servers, type Message } from '@/lib/data'

export type View =
  | { kind: 'home' }
  | { kind: 'dm'; dmId: string }
  | { kind: 'channel'; serverId: string; channelId: string }

type VoiceState = { serverId: string; channelId: string; muted: boolean; deafened: boolean; camera: boolean } | null

type ChatContextValue = {
  view: View
  openHome: () => void
  openDm: (dmId: string) => void
  openServer: (serverId: string) => void
  openChannel: (serverId: string, channelId: string) => void
  messages: Record<string, Message[]>
  typing: Record<string, string | null>
  sendMessage: (conversationId: string, content: string) => void
  deleteMessage: (conversationId: string, messageId: string) => void
  voice: VoiceState
  joinVoice: (serverId: string, channelId: string) => void
  leaveVoice: () => void
  toggleVoice: (key: 'muted' | 'deafened' | 'camera') => void
  mobileNavOpen: boolean
  setMobileNavOpen: (open: boolean) => void
  showMembers: boolean
  toggleMembers: () => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

let idCounter = 0
const nextId = () => `msg-${Date.now()}-${idCounter++}`

export function ChatProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>({ kind: 'home' })
  const [messages, setMessages] = useState(seedMessages)
  const [typing, setTyping] = useState<Record<string, string | null>>({})
  const [voice, setVoice] = useState<VoiceState>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [showMembers, setShowMembers] = useState(true)
  const lastChannel = useRef<Record<string, string>>({})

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
    const server = servers.find((s) => s.id === serverId)
    if (!server) return
    const channelId =
      lastChannel.current[serverId] ?? server.channels.find((c) => c.type === 'text')?.id ?? server.channels[0].id
    lastChannel.current[serverId] = channelId
    setView({ kind: 'channel', serverId, channelId })
  }, [])

  const sendMessage = useCallback((conversationId: string, content: string) => {
    const text = content.trim()
    if (!text) return
    setMessages((prev) => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] ?? []), { id: nextId(), authorId: ME_ID, content: text, ts: Date.now() }],
    }))

    const dm = directMessages.find((d) => d.id === conversationId)
    if (!dm) return
    setTimeout(() => setTyping((t) => ({ ...t, [conversationId]: dm.userId })), 600)
    setTimeout(() => {
      setTyping((t) => ({ ...t, [conversationId]: null }))
      const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)]
      setMessages((prev) => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] ?? []), { id: nextId(), authorId: dm.userId, content: reply, ts: Date.now() }],
      }))
    }, 2200)
  }, [])

  const deleteMessage = useCallback((conversationId: string, messageId: string) => {
    setMessages((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).filter((msg) => msg.id !== messageId),
    }))
  }, [])

  const joinVoice = useCallback((serverId: string, channelId: string) => {
    setVoice((v) =>
      v?.channelId === channelId && v.serverId === serverId
        ? v
        : { serverId, channelId, muted: false, deafened: false, camera: false },
    )
  }, [])

  const leaveVoice = useCallback(() => setVoice(null), [])

  const toggleVoice = useCallback((key: 'muted' | 'deafened' | 'camera') => {
    setVoice((v) => (v ? { ...v, [key]: !v[key] } : v))
  }, [])

  const toggleMembers = useCallback(() => setShowMembers((s) => !s), [])

  const value = useMemo(
    () => ({
      view,
      openHome,
      openDm,
      openServer,
      openChannel,
      messages,
      typing,
      sendMessage,
      deleteMessage,
      voice,
      joinVoice,
      leaveVoice,
      toggleVoice,
      mobileNavOpen,
      setMobileNavOpen,
      showMembers,
      toggleMembers,
    }),
    [view, openHome, openDm, openServer, openChannel, messages, typing, sendMessage, deleteMessage, voice, joinVoice, leaveVoice, toggleVoice, mobileNavOpen, showMembers, toggleMembers],
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}
