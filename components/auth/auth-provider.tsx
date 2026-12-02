'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { doc, getDoc, onSnapshot, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore'
import { firebaseConfigured, getDb, getFirebaseAuth } from '@/lib/firebase'
import { HANDLE_PATTERN, randomColor, toProfile, type Status, type UserProfile } from '@/lib/types'

type SignUpInput = { email: string; password: string; name: string; handle: string }

type AuthContextValue = {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (input: SignUpInput) => Promise<void>
  signOut: () => Promise<void>
  setStatus: (status: Status) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const errorMessages: Record<string, string> = {
  'auth/invalid-credential': 'E-posta ya da şifre hatalı.',
  'auth/invalid-email': 'Geçerli bir e-posta adresi gir.',
  'auth/user-not-found': 'Bu e-posta ile kayıtlı hesap yok.',
  'auth/wrong-password': 'E-posta ya da şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta zaten kullanılıyor.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.',
  'auth/operation-not-allowed': 'E-posta/şifre girişi Firebase konsolunda etkin değil.',
  'auth/network-request-failed': 'Bağlantı hatası. İnternetini kontrol et.',
  'permission-denied': 'Bu işlem için yetkin yok. Firestore kurallarını kontrol et.',
}

export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code
  if (code && errorMessages[code]) return errorMessages[code]
  if (err instanceof Error && !code) return err.message
  return 'Bir şeyler ters gitti. Tekrar dene.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(firebaseConfigured)
  const presenceSet = useRef(false)

  useEffect(() => {
    if (!firebaseConfigured) return
    return onAuthStateChanged(getFirebaseAuth(), (u) => {
      setUser(u)
      presenceSet.current = false
      if (!u) {
        setProfile(null)
        setLoading(false)
      }
    })
  }, [])

  useEffect(() => {
    if (!user) return
    const ref = doc(getDb(), 'users', user.uid)
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setProfile(null)
          return
        }
        const p = toProfile(snap.id, snap.data())
        setProfile(p)
        setLoading(false)
        if (!presenceSet.current) {
          presenceSet.current = true
          if (p.status === 'offline') updateDoc(ref, { status: 'online' }).catch(() => {})
        }
      },
      () => setLoading(false),
    )
    const markOffline = () => {
      updateDoc(ref, { status: 'offline' }).catch(() => {})
    }
    window.addEventListener('pagehide', markOffline)
    return () => {
      unsub()
      window.removeEventListener('pagehide', markOffline)
    }
  }, [user])

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
  }, [])

  const signUp = useCallback(async ({ email, password, name, handle }: SignUpInput) => {
    const cleanHandle = handle.trim().toLowerCase()
    const cleanName = name.trim()
    if (!cleanName || cleanName.length > 32) throw new Error('Görünen ad 1-32 karakter olmalı.')
    if (!HANDLE_PATTERN.test(cleanHandle))
      throw new Error('Kullanıcı adı 3-20 karakter olmalı; yalnızca küçük harf, rakam, nokta ve alt çizgi.')

    const db = getDb()
    const handleRef = doc(db, 'handles', cleanHandle)
    if ((await getDoc(handleRef)).exists()) throw new Error('Bu kullanıcı adı alınmış.')

    const cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
    try {
      await updateProfile(cred.user, { displayName: cleanName })
      const batch = writeBatch(db)
      batch.set(handleRef, { uid: cred.user.uid })
      batch.set(doc(db, 'users', cred.user.uid), {
        name: cleanName,
        handle: cleanHandle,
        color: randomColor(),
        status: 'online',
        activity: '',
        createdAt: serverTimestamp(),
      })
      await batch.commit()
    } catch (err) {
      await deleteUser(cred.user).catch(() => {})
      throw err
    }
  }, [])

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth()
    const uid = auth.currentUser?.uid
    if (uid) await updateDoc(doc(getDb(), 'users', uid), { status: 'offline' }).catch(() => {})
    await fbSignOut(auth)
  }, [])

  const setStatus = useCallback(
    async (status: Status) => {
      if (!user) return
      await updateDoc(doc(getDb(), 'users', user.uid), { status })
    },
    [user],
  )

  const value = useMemo(
    () => ({ user, profile, loading, signIn, signUp, signOut, setStatus }),
    [user, profile, loading, signIn, signUp, signOut, setStatus],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
