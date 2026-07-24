import { localDate, daysBetween, addDays } from './dateUtils.js'
import { ACHIEVEMENTS, LEAGUES } from '../data/meta.js'
import {
  MAX_HEARTS, HEART_REGEN_MS, pickDailyQuests, seedLeagueBots,
} from './initialState.js'

// ---- Level dari XP ----
export function xpNeed(level) { return 100 + (level - 1) * 50 }
export function levelFromXp(xp) {
  let level = 1, remaining = xp
  while (remaining >= xpNeed(level)) { remaining -= xpNeed(level); level++ }
  return { level, into: remaining, need: xpNeed(level) }
}

function statValue(state, stat) {
  switch (stat) {
    case 'lessonsDone': return state.stats.lessonsDone
    case 'perfectLessons': return state.stats.perfectLessons
    case 'bossesBeaten': return state.stats.bossesBeaten
    case 'wordsMastered': return state.stats.wordsMastered
    case 'totalGems': return state.stats.totalGems
    case 'promotions': return state.stats.promotions
    case 'streak': return state.streak
    case 'totalXp': return state.xp
    default: return 0
  }
}

// Buka achievement yang syaratnya sudah terpenuhi; beri hadiah gems.
function unlockAchievements(state) {
  let gemsGained = 0
  const newAch = { ...state.achievements }
  const flash = [...(state.flash || [])]
  for (const a of ACHIEVEMENTS) {
    if (!newAch[a.id] && statValue(state, a.stat) >= a.target) {
      newAch[a.id] = true
      gemsGained += 30
      flash.push({ id: 'ach-' + a.id + '-' + Date.now(), type: 'ach', text: `Badge terbuka: ${a.name}`, icon: a.icon })
    }
  }
  if (gemsGained === 0) return state
  return {
    ...state,
    achievements: newAch,
    gems: state.gems + gemsGained,
    stats: { ...state.stats, totalGems: state.stats.totalGems + gemsGained },
    flash,
  }
}

// Pulihkan nyawa berdasar waktu (dipanggil di TICK)
function regenHearts(state, now) {
  if (state.hearts >= state.maxHearts || !state.heartRegenAt) return state
  if (now < state.heartRegenAt) return state
  let hearts = state.hearts
  let next = state.heartRegenAt
  while (hearts < state.maxHearts && now >= next) {
    hearts += 1
    next += HEART_REGEN_MS
  }
  return { ...state, hearts, heartRegenAt: hearts >= state.maxHearts ? null : next }
}

// Pergantian hari: reset harian, cek streak/freeze, refill nyawa, cek liga
function dailyRollover(state, todayStr) {
  let next = { ...state }

  // --- Streak & freeze ---
  if (state.lastActiveDate) {
    const gap = daysBetween(state.lastActiveDate, todayStr)
    if (gap >= 2) {
      // Ada hari yang bolong
      if (state.streakFreezes > 0 && gap === 2) {
        // Freeze menyelamatkan: anggap kemarin aktif supaya streak lanjut
        next.streakFreezes = state.streakFreezes - 1
        next.lastActiveDate = addDays(todayStr, -1)
        next.flash = [...(state.flash || []), { id: 'freeze-' + Date.now(), type: 'info', text: 'Streak Freeze terpakai! Streak-mu aman 🧊', icon: '🧊' }]
      } else {
        next.streak = 0
      }
    }
  }

  // --- Reset harian & quest baru ---
  next.today = {
    date: todayStr,
    xpToday: 0,
    lessonsToday: 0,
    perfectToday: 0,
    correctToday: 0,
    quests: pickDailyQuests(),
  }
  if (!next.stats.xpHistory[todayStr]) {
    next.stats = { ...next.stats, xpHistory: { ...next.stats.xpHistory, [todayStr]: 0 } }
  }

  // --- Refill nyawa tiap hari baru ---
  next.hearts = next.maxHearts
  next.heartRegenAt = null

  // --- Bot liga dapat XP tiap hari supaya papan skor hidup ---
  next.league = {
    ...next.league,
    bots: next.league.bots.map((b) => ({ ...b, xp: b.xp + Math.floor(Math.random() * 60) + 10 })),
  }

  // --- Cek akhir minggu liga (7 hari) ---
  if (daysBetween(next.league.weekStart, todayStr) >= 7) {
    next = endLeagueWeek(next, todayStr)
  }

  return next
}

// Finalisasi minggu liga: promosi 3 teratas, degradasi 2 terbawah
function endLeagueWeek(state, todayStr) {
  const board = [
    { name: state.profile.name, av: state.profile.avatar, xp: state.league.myXp, me: true },
    ...state.league.bots,
  ].sort((a, b) => b.xp - a.xp)
  const myRank = board.findIndex((r) => r.me) + 1
  const total = board.length
  let tier = state.league.tier
  let result = 'stay'
  let promotions = state.stats.promotions
  if (myRank <= 3 && tier < LEAGUES.length - 1) { tier += 1; result = 'promo'; promotions += 1 }
  else if (myRank > total - 2 && tier > 0) { tier -= 1; result = 'demo' }

  const flash = [...(state.flash || [])]
  if (result === 'promo') flash.push({ id: 'promo-' + Date.now(), type: 'good', text: `Naik ke Liga ${LEAGUES[tier].name}! ${LEAGUES[tier].icon}`, icon: '🎉' })
  if (result === 'demo') flash.push({ id: 'demo-' + Date.now(), type: 'warn', text: `Turun ke Liga ${LEAGUES[tier].name}. Ayo bangkit!`, icon: '💪' })

  return {
    ...state,
    stats: { ...state.stats, promotions },
    league: { tier, weekStart: todayStr, myXp: 0, bots: seedLeagueBots(), lastResult: result },
    flash,
  }
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.state, flash: [] }

    case 'ONBOARD': {
      const p = action.payload
      return {
        ...state,
        onboarded: true,
        profile: { ...state.profile, ...p },
      }
    }

    case 'SET_LANG':
      return { ...state, profile: { ...state.profile, lang: action.lang } }

    case 'TICK': {
      const now = Date.now()
      const todayStr = localDate()
      let next = state
      if (state.today.date !== todayStr) next = dailyRollover(next, todayStr)
      next = regenHearts(next, now)
      return next
    }

    case 'LOSE_HEART': {
      if (state.hearts <= 0) return state
      const hearts = state.hearts - 1
      return {
        ...state,
        hearts,
        heartRegenAt: state.heartRegenAt || Date.now() + HEART_REGEN_MS,
      }
    }

    case 'REFILL_HEARTS':
      return { ...state, hearts: state.maxHearts, heartRegenAt: null }

    case 'ADD_GEMS':
      return {
        ...state,
        gems: state.gems + action.amount,
        stats: { ...state.stats, totalGems: state.stats.totalGems + Math.max(0, action.amount) },
      }

    case 'LESSON_COMPLETE': {
      const { courseId, nodeId, isBoss, baseXp, perfect, correctCount, heartsUsed } = action.payload
      const todayStr = localDate()

      // XP (dengan boost bila aktif)
      let xpEarned = baseXp
      let usedBoost = false
      if (state.xpBoostNext) { xpEarned *= 2; usedBoost = true }

      // Gems
      let gemsEarned = isBoss ? 30 : 10
      if (perfect) gemsEarned += 5

      // Streak
      let streak = state.streak
      let lastActiveDate = state.lastActiveDate
      if (lastActiveDate !== todayStr) {
        if (!lastActiveDate) streak = 1
        else {
          const diff = daysBetween(lastActiveDate, todayStr)
          streak = diff === 1 ? streak + 1 : 1
        }
        lastActiveDate = todayStr
      }

      // Progress node (simpan crown terbaik)
      const prev = state.progress[courseId]?.completed[nodeId]
      const stars = perfect ? 3 : heartsUsed <= 1 ? 2 : 1
      const bestStars = Math.max(stars, prev?.stars || 0)
      const firstTime = !prev

      // Stats
      const stats = {
        ...state.stats,
        lessonsDone: state.stats.lessonsDone + 1,
        perfectLessons: state.stats.perfectLessons + (perfect ? 1 : 0),
        bossesBeaten: state.stats.bossesBeaten + (isBoss && firstTime ? 1 : 0),
        totalGems: state.stats.totalGems + gemsEarned,
        xpHistory: {
          ...state.stats.xpHistory,
          [todayStr]: (state.stats.xpHistory[todayStr] || 0) + xpEarned,
        },
      }

      let next = {
        ...state,
        xp: state.xp + xpEarned,
        level: levelFromXp(state.xp + xpEarned).level,
        gems: state.gems + gemsEarned,
        streak,
        lastActiveDate,
        xpBoostNext: usedBoost ? false : state.xpBoostNext,
        progress: {
          ...state.progress,
          [courseId]: {
            ...state.progress[courseId],
            completed: {
              ...state.progress[courseId].completed,
              [nodeId]: { done: true, stars: bestStars },
            },
          },
        },
        today: {
          ...state.today,
          xpToday: state.today.xpToday + xpEarned,
          lessonsToday: state.today.lessonsToday + 1,
          perfectToday: state.today.perfectToday + (perfect ? 1 : 0),
          correctToday: state.today.correctToday + correctCount,
        },
        league: { ...state.league, myXp: state.league.myXp + xpEarned },
        stats,
        _lastReward: { xpEarned, gemsEarned, usedBoost }, // dibaca oleh modal hasil
      }

      next = unlockAchievements(next)
      return next
    }

    case 'RECORD_WORDS': {
      // events: [{ word, t, correct }]
      const srs = { ...state.srs }
      for (const ev of action.events) {
        if (!ev.word) continue
        const cur = srs[ev.word] || { t: ev.t, level: 0, wrong: 0, seen: 0 }
        srs[ev.word] = {
          t: ev.t || cur.t,
          level: ev.correct ? Math.min(3, cur.level + 1) : Math.max(0, cur.level - 1),
          wrong: cur.wrong + (ev.correct ? 0 : 1),
          seen: cur.seen + 1,
        }
      }
      const wordsMastered = Object.values(srs).filter((s) => s.level >= 2).length
      let next = { ...state, srs, stats: { ...state.stats, wordsMastered } }
      next = unlockAchievements(next)
      return next
    }

    case 'CLAIM_QUEST': {
      const quests = state.today.quests.map((q) => {
        if (q.id !== action.questId || q.claimed) return q
        return { ...q, claimed: true }
      })
      const q = state.today.quests.find((x) => x.id === action.questId)
      if (!q || q.claimed) return state
      return {
        ...state,
        today: { ...state.today, quests },
        gems: state.gems + q.reward,
        stats: { ...state.stats, totalGems: state.stats.totalGems + q.reward },
      }
    }

    case 'BUY_ITEM': {
      const item = action.item
      if (state.gems < item.price) return state
      let next = { ...state, gems: state.gems - item.price }
      if (item.type === 'consumable') {
        if (item.id === 'streak_freeze') {
          const cur = state.streakFreezes || 0
          if (item.max && cur >= item.max) return state
          next.streakFreezes = cur + 1
        } else {
          next.inventory = { ...state.inventory, [item.id]: (state.inventory[item.id] || 0) + 1 }
        }
      } else if (item.type === 'refill') {
        next.hearts = state.maxHearts
        next.heartRegenAt = null
      } else if (item.type === 'boost') {
        next.xpBoostNext = true
      } else if (item.type === 'cosmetic') {
        next.inventory = { ...state.inventory, [item.id]: true }
        next.equipped = item.id
      }
      next.flash = [...(state.flash || []), { id: 'buy-' + Date.now(), type: 'good', text: `Dibeli: ${item.name}`, icon: item.icon }]
      return next
    }

    case 'EQUIP':
      return { ...state, equipped: state.equipped === action.itemId ? null : action.itemId }

    case 'SIM_WEEK_END': // tombol demo di profil
      return endLeagueWeek({ ...state }, localDate())

    case 'CLEAR_FLASH':
      return { ...state, flash: [] }

    case 'RESET_ALL':
      return action.fresh

    default:
      return state
  }
}
