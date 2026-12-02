'use client'

import { useEffect, useRef, useState } from 'react'
import { AtSign, Hash, PlusCircle, SendHorizontal, Smile, Trash2 } from 'lucide-react'
import { ME_ID, users, type Message } from '@/lib/data'
import { useChat } from './store'
import { UserAvatar } from './user-avatar'

const timeFmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' })
const dateFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })

const GROUP_WINDOW = 5 * 60_000

function MessageRow({
  message,
  grouped,
  onDelete,
}: {
  message: Message
  grouped: boolean
  onDelete: () => void
}) {
  const author = users[message.authorId]
  const mine = message.authorId === ME_ID
  return (
    <li className={`group relative flex gap-4 px-4 hover:bg-foreground/[0.03] ${grouped ? 'py-0.5' : 'mt-4 py-0.5'}`}>
      <div className="w-10 shrink-0">
        {grouped ? (
          <time
            dateTime={new Date(message.ts).toISOString()}
            className="hidden pt-1 text-[11px] text-muted-foreground group-hover:block"
          >
            {timeFmt.format(message.ts)}
          </time>
        ) : (
          <UserAvatar user={author} showStatus={false} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {!grouped && (
          <p className="flex items-baseline gap-2">
            <span className="font-semibold" style={{ color: author.color }}>
              {author.name}
            </span>
            <time dateTime={new Date(message.ts).toISOString()} className="text-xs text-muted-foreground">
              {dateFmt.format(message.ts)} {timeFmt.format(message.ts)}
            </time>
          </p>
        )}
        <p className="whitespace-pre-wrap break-words leading-relaxed text-foreground/90">{message.content}</p>
      </div>
      {mine && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Mesajı sil"
          className="absolute -top-3 right-4 rounded-md border border-border bg-panel p-1.5 text-muted-foreground opacity-0 transition-opacity hover:text-dnd focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      )}
    </li>
  )
}

function Composer({ placeholder, onSend }: { placeholder: string; onSend: (text: string) => void }) {
  const [value, setValue] = useState('')
  const submit = () => {
    if (!value.trim()) return
    onSend(value)
    setValue('')
  }
  return (
    <form
      className="px-4 pb-5 pt-1"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="flex items-end gap-2 rounded-lg bg-input px-3 py-2">
        <button type="button" aria-label="Dosya ekle" className="p-1 text-muted-foreground hover:text-foreground">
          <PlusCircle className="size-6" aria-hidden="true" />
        </button>
        <label htmlFor="composer" className="sr-only">
          {placeholder}
        </label>
        <textarea
          id="composer"
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              submit()
            }
          }}
          placeholder={placeholder}
          className="max-h-40 min-h-8 flex-1 resize-none bg-transparent py-1 leading-relaxed outline-none placeholder:text-muted-foreground field-sizing-content"
        />
        <button type="button" aria-label="Emoji" className="p-1 text-muted-foreground hover:text-foreground">
          <Smile className="size-6" aria-hidden="true" />
        </button>
        <button
          type="submit"
          aria-label="Gönder"
          disabled={!value.trim()}
          className="rounded-md bg-primary p-1.5 text-primary-foreground transition-opacity disabled:opacity-40"
        >
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

export function ChatView({
  conversationId,
  title,
  kind,
}: {
  conversationId: string
  title: string
  kind: 'channel' | 'dm'
}) {
  const { messages, typing, sendMessage, deleteMessage } = useChat()
  const list = messages[conversationId] ?? []
  const typingUser = typing[conversationId]
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [list.length, conversationId, typingUser])

  const Icon = kind === 'channel' ? Hash : AtSign

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto" role="log" aria-live="polite" aria-label={`${title} mesajları`}>
        <div className="flex min-h-full flex-col justify-end pb-4">
          <div className="px-4 pb-2 pt-10">
            <span className="mb-3 flex size-16 items-center justify-center rounded-full bg-accent">
              <Icon className="size-9" aria-hidden="true" />
            </span>
            <h2 className="text-balance text-3xl font-bold">
              {kind === 'channel' ? `#${title} kanalına hoş geldin!` : title}
            </h2>
            <p className="mt-1 text-muted-foreground">
              {kind === 'channel'
                ? `Bu, #${title} kanalının başlangıcı.`
                : `${title} ile olan özel mesaj geçmişinin başlangıcı.`}
            </p>
          </div>
          <ul>
            {list.map((msg, i) => {
              const prev = list[i - 1]
              const grouped = !!prev && prev.authorId === msg.authorId && msg.ts - prev.ts < GROUP_WINDOW
              return (
                <MessageRow
                  key={msg.id}
                  message={msg}
                  grouped={grouped}
                  onDelete={() => deleteMessage(conversationId, msg.id)}
                />
              )
            })}
          </ul>
          <div ref={endRef} />
        </div>
      </div>
      <p className="h-5 px-4 text-xs text-muted-foreground" aria-live="polite">
        {typingUser && (
          <>
            <span className="font-semibold text-foreground">{users[typingUser].name}</span> yazıyor
            <span className="ml-1 inline-flex gap-0.5 align-middle" aria-hidden="true">
              <span className="size-1 animate-bounce rounded-full bg-muted-foreground" />
              <span className="size-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
              <span className="size-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
            </span>
          </>
        )}
      </p>
      <Composer
        placeholder={kind === 'channel' ? `#${title} kanalına mesaj gönder` : `@${title} kullanıcısına mesaj gönder`}
        onSend={(text) => sendMessage(conversationId, text)}
      />
    </div>
  )
}
