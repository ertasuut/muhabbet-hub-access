export type Status = 'online' | 'idle' | 'dnd' | 'offline'

export type User = {
  id: string
  name: string
  handle: string
  status: Status
  color: string
  activity?: string
  role?: string
}

export type Channel = {
  id: string
  name: string
  type: 'text' | 'voice'
  category: string
  topic?: string
  voiceMembers?: string[]
}

export type Server = {
  id: string
  name: string
  short: string
  color: string
  members: string[]
  channels: Channel[]
}

export type Message = {
  id: string
  authorId: string
  content: string
  ts: number
}

export type DirectMessage = {
  id: string
  userId: string
}

export const ME_ID = 'me'

export const users: Record<string, User> = {
  me: { id: 'me', name: 'Deniz', handle: 'deniz', status: 'online', color: '#f97316', role: 'Kurucu' },
  ayse: { id: 'ayse', name: 'Ayşe', handle: 'ayse.k', status: 'online', color: '#ec4899', activity: 'Spotify dinliyor', role: 'Moderatör' },
  mehmet: { id: 'mehmet', name: 'Mehmet', handle: 'memo', status: 'idle', color: '#22c55e', activity: 'Valorant oynuyor' },
  zeynep: { id: 'zeynep', name: 'Zeynep', handle: 'zeyno', status: 'online', color: '#8b5cf6', role: 'Moderatör' },
  emre: { id: 'emre', name: 'Emre', handle: 'emre.dev', status: 'dnd', color: '#0ea5e9', activity: 'Kod yazıyor' },
  elif: { id: 'elif', name: 'Elif', handle: 'elif', status: 'offline', color: '#eab308' },
  can: { id: 'can', name: 'Can', handle: 'canbaba', status: 'online', color: '#14b8a6', activity: 'Çay demliyor' },
  selin: { id: 'selin', name: 'Selin', handle: 'selin.s', status: 'offline', color: '#f43f5e' },
}

export const servers: Server[] = [
  {
    id: 'cay-ocagi',
    name: 'Çay Ocağı',
    short: 'ÇO',
    color: '#f97316',
    members: ['me', 'ayse', 'mehmet', 'zeynep', 'emre', 'elif', 'can', 'selin'],
    channels: [
      { id: 'genel', name: 'genel', type: 'text', category: 'Sohbet', topic: 'Her şeyden biraz muhabbet' },
      { id: 'duyurular', name: 'duyurular', type: 'text', category: 'Sohbet', topic: 'Önemli haberler burada' },
      { id: 'mizah', name: 'mizah', type: 'text', category: 'Sohbet', topic: 'Capsler, şakalar, kahkahalar' },
      { id: 'muzik', name: 'müzik', type: 'text', category: 'Sohbet', topic: 'Ne dinliyoruz bugün?' },
      { id: 'salon', name: 'Salon', type: 'voice', category: 'Sesli Odalar', voiceMembers: ['ayse', 'can'] },
      { id: 'oyun', name: 'Oyun Odası', type: 'voice', category: 'Sesli Odalar', voiceMembers: ['mehmet'] },
      { id: 'sessiz', name: 'Sessiz Köşe', type: 'voice', category: 'Sesli Odalar', voiceMembers: [] },
    ],
  },
  {
    id: 'kodcular',
    name: 'Kodcular Kahvesi',
    short: 'KK',
    color: '#0ea5e9',
    members: ['me', 'emre', 'zeynep', 'can'],
    channels: [
      { id: 'yardim', name: 'yardım', type: 'text', category: 'Geliştirme', topic: 'Takıldığın yeri sor' },
      { id: 'projeler', name: 'projeler', type: 'text', category: 'Geliştirme', topic: 'Neler yapıyorsun, göster' },
      { id: 'pair', name: 'Eşli Programlama', type: 'voice', category: 'Sesli Odalar', voiceMembers: ['emre'] },
    ],
  },
  {
    id: 'kitap',
    name: 'Kitap Kulübü',
    short: 'KT',
    color: '#8b5cf6',
    members: ['me', 'ayse', 'elif', 'selin'],
    channels: [
      { id: 'okuyoruz', name: 'okuyoruz', type: 'text', category: 'Kulüp', topic: 'Bu ayın kitabı: Kürk Mantolu Madonna' },
      { id: 'oneriler', name: 'öneriler', type: 'text', category: 'Kulüp' },
      { id: 'bulusma', name: 'Aylık Buluşma', type: 'voice', category: 'Sesli Odalar', voiceMembers: [] },
    ],
  },
]

export const directMessages: DirectMessage[] = [
  { id: 'dm-ayse', userId: 'ayse' },
  { id: 'dm-mehmet', userId: 'mehmet' },
  { id: 'dm-zeynep', userId: 'zeynep' },
  { id: 'dm-can', userId: 'can' },
  { id: 'dm-emre', userId: 'emre' },
]

const base = Date.UTC(2026, 1, 12, 9, 0, 0)
const m = (min: number) => base + min * 60_000

export const seedMessages: Record<string, Message[]> = {
  'cay-ocagi/genel': [
    { id: 'g1', authorId: 'can', content: 'Günaydın millet! Çaylar demlendi, buyurun.', ts: m(0) },
    { id: 'g2', authorId: 'ayse', content: 'Günaydın! Bir bardak da bana, açık olsun lütfen.', ts: m(2) },
    { id: 'g3', authorId: 'ayse', content: 'Bu akşam film gecesi yapıyor muyuz?', ts: m(3) },
    { id: 'g4', authorId: 'mehmet', content: 'Ben varım. Ama korku filmi olmasın bu sefer.', ts: m(11) },
    { id: 'g5', authorId: 'zeynep', content: 'Oylama açalım o zaman. Saat 21:00 Salon odasında buluşuruz.', ts: m(15) },
    { id: 'g6', authorId: 'can', content: 'Tamamdır, ben de çekirdek getiriyorum.', ts: m(16) },
  ],
  'cay-ocagi/duyurular': [
    { id: 'd1', authorId: 'zeynep', content: 'Sunucuya hoş geldiniz! Lütfen kuralları okumayı unutmayın.', ts: m(-600) },
    { id: 'd2', authorId: 'me', content: 'Yeni sesli oda eklendi: Sessiz Köşe. Ders çalışanlar için.', ts: m(-30) },
  ],
  'cay-ocagi/mizah': [
    { id: 'z1', authorId: 'mehmet', content: 'Pazartesi sendromu diye bir şey yok, sadece pazartesi var.', ts: m(-90) },
    { id: 'z2', authorId: 'can', content: 'Ağır felsefe bu sabah sabah.', ts: m(-88) },
  ],
  'cay-ocagi/muzik': [
    { id: 'mu1', authorId: 'ayse', content: 'Bugün tamamen Barış Manço günü.', ts: m(-45) },
  ],
  'kodcular/yardim': [
    { id: 'y1', authorId: 'emre', content: 'useEffect içinde fetch yapmayın arkadaşlar, SWR kullanın.', ts: m(-120) },
    { id: 'y2', authorId: 'zeynep', content: 'Server Component varken neden client tarafında çekelim ki zaten?', ts: m(-118) },
  ],
  'kodcular/projeler': [
    { id: 'p1', authorId: 'can', content: 'Çay siparişi botu yazdım, sunucuya ekleyeyim mi?', ts: m(-200) },
  ],
  'kitap/okuyoruz': [
    { id: 'k1', authorId: 'elif', content: 'Raif Efendi karakteri beni çok etkiledi.', ts: m(-300) },
    { id: 'k2', authorId: 'ayse', content: 'Aynen, özellikle Berlin kısımları muhteşem.', ts: m(-290) },
  ],
  'dm-ayse': [
    { id: 'a1', authorId: 'ayse', content: 'Akşam geliyor musun film gecesine?', ts: m(5) },
    { id: 'a2', authorId: 'me', content: 'Tabii ki, kaçırır mıyım hiç.', ts: m(7) },
  ],
  'dm-mehmet': [{ id: 'mh1', authorId: 'mehmet', content: 'Kanka akşam bir el atalım mı?', ts: m(-60) }],
  'dm-zeynep': [{ id: 'zy1', authorId: 'me', content: 'Yeni kanal izinlerini ayarladım.', ts: m(-180) }],
  'dm-can': [{ id: 'c1', authorId: 'can', content: 'Çay botunun linkini attım bak.', ts: m(-240) }],
  'dm-emre': [],
}

export const autoReplies = [
  'Haha, aynen öyle!',
  'Doğru diyorsun, katılıyorum.',
  'Bir dakika, çayımı tazeleyip geliyorum.',
  'Harika fikir, hemen yapalım.',
  'Valla hiç düşünmemiştim bunu.',
  'Tamamdır, akşam konuşuruz.',
]

export const statusLabel: Record<Status, string> = {
  online: 'Çevrimiçi',
  idle: 'Boşta',
  dnd: 'Rahatsız Etmeyin',
  offline: 'Çevrimdışı',
}
