import { localDate } from './dateUtils.js'
import { QUEST_POOL, LEAGUE_BOTS } from '../data/meta.js'

export const MAX_HEARTS = 5
export const HEART_REGEN_MS = 25 * 60 * 1000 // 1 nyawa / 25 menit
export const STARTING_GEMS = 300

// Pilih 3 quest acak dari pool
export function pickDailyQuests() {
  const pool = [...QUEST_POOL]
  const chosen = []
  while (chosen.length < 3 && pool.length) {
    const i = Math.floor(Math.random() * pool.length)
    chosen.push({ ...pool[i], claimed: false })
    pool.splice(i, 1)
  }
  return chosen
}

// Bangun leaderboard bot untuk liga
export function seedLeagueBots() {
  const shuffled = [...LEAGUE_BOTS].sort(() => Math.random() - 0.5).slice(0, 9)
  return shuffled.map((b) => ({ ...b, xp: Math.floor(Math.random() * 120) + 10 }))
}

export function makeInitialState() {
  const today = localDate()
  return {
    onboarded: false,
    profile: {
      name: 'Kamu',
      avatar: '🦉',
      lang: 'en',
      level: 'beginner',
      goalId: 'regular',
      goalXp: 50,
    },

    // Gamifikasi inti
    xp: 0, // total XP (untuk level user)
    level: 1,
    gems: STARTING_GEMS,
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    heartRegenAt: null, // timestamp kapan nyawa berikutnya pulih

    streak: 0,
    lastActiveDate: null,
    streakFreezes: 0,

    // Progress per course: completed[nodeId] = { stars, done, best }
    progress: {
      en: { completed: {} },
      fr: { completed: {} },
    },

    // Harian
    today: {
      date: today,
      xpToday: 0,
      lessonsToday: 0,
      perfectToday: 0,
      correctToday: 0,
      quests: pickDailyQuests(),
    },

    // Statistik
    stats: {
      lessonsDone: 0,
      perfectLessons: 0,
      bossesBeaten: 0,
      wordsMastered: 0,
      totalGems: STARTING_GEMS,
      promotions: 0,
      timeSpentSec: 0,
      xpHistory: { [today]: 0 }, // date -> xp
    },

    // Achievement yang sudah terbuka: id -> true
    achievements: {},

    // Toko: itemId -> jumlah (consumable) / true (cosmetic)
    inventory: {},
    equipped: null, // cosmetic yang dipakai avatar
    xpBoostNext: false, // boost aktif untuk lesson berikutnya

    // Liga
    league: {
      tier: 0,
      weekStart: today,
      myXp: 0,
      bots: seedLeagueBots(),
      lastResult: null, // 'promo' | 'demo' | 'stay'
    },

    // SRS practice: word -> { t, level(0-3), wrong, seen }
    srs: {},

    // transient flag untuk toast (dibaca lalu dibersihkan UI)
    flash: null,
  }
}
