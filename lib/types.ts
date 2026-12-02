import type { DocumentData, Timestamp } from 'firebase/firestore'

export type Status = 'online' | 'idle' | 'dnd' | 'offline'

export type UserProfile = {
  id: string
  name: string
  handle: string
  color: string
  status: Status
  activity?: string
}

export type Channel = {
  id: string
  name: string
  type: 'text' | 'voice'
  category: string
  topic?: string
  voiceMembers: string[]
  createdAt: number
}

export type Server = {
  id: string
  name: string
  short: string
  color: string
  ownerId: string
  members: string[]
  createdAt: number
}

export type Message = {
  id: string
  authorId: string
  content: string
  ts: number
}

export type DirectMessage = {
  id: string
  members: string[]
  updatedAt: number
}

export const statusLabel: Record<Status, string> = {
  online: 'Çevrimiçi',
  idle: 'Boşta',
  dnd: 'Rahatsız Etmeyin',
  offline: 'Çevrimdışı',
}

export const AVATAR_COLORS = ['#f97316', '#ec4899', '#22c55e', '#8b5cf6', '#0ea5e9', '#eab308', '#14b8a6', '#f43f5e']

export const randomColor = () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]

export const HANDLE_PATTERN = /^[a-z0-9._]{3,20}$/

export function toMillis(value: unknown): number {
  const ts = value as Timestamp | null | undefined
  return ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now()
}

export function toProfile(id: string, d: DocumentData): UserProfile {
  return {
    id,
    name: d.name ?? 'Kullanıcı',
    handle: d.handle ?? '',
    color: d.color ?? AVATAR_COLORS[0],
    status: (d.status as Status) ?? 'offline',
    activity: d.activity || undefined,
  }
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toLocaleUpperCase('tr-TR'))
      .join('') || '?'
  )
}
