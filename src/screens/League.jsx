import { useMemo } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { LEAGUES } from '../data/meta.js'
import { daysBetween, localDate } from '../state/dateUtils.js'

export default function League() {
  const { state } = useGame()
  const tier = LEAGUES[state.league.tier]
  const daysLeft = Math.max(0, 7 - daysBetween(state.league.weekStart, localDate()))

  const board = useMemo(() => {
    const rows = [
      { name: state.profile.name, av: state.profile.avatar, xp: state.league.myXp, me: true },
      ...state.league.bots,
    ]
    return rows.sort((a, b) => b.xp - a.xp)
  }, [state.league, state.profile])

  const total = board.length

  return (
    <div className="screen">
      <div className="league-head">
        <div style={{ fontSize: 20, fontWeight: 900 }}>Liga {tier.name}</div>
        <div className="league-tiers">
          {LEAGUES.map((l, i) => (
            <span key={l.id} className={`tier ${i === state.league.tier ? 'active' : ''}`}>{l.icon}</span>
          ))}
        </div>
        <p style={{ fontWeight: 800, fontSize: 13 }}>
          {daysLeft > 0 ? `${daysLeft} hari lagi · 3 teratas naik liga` : 'Minggu berakhir hari ini!'}
        </p>
      </div>

      <div className="pad">
        {board.map((r, i) => {
          const rank = i + 1
          const promo = rank <= 3
          const demo = rank > total - 2
          return (
            <div key={r.name + i}>
              <div className={`rank-row ${r.me ? 'me' : ''} ${promo ? 'promo' : ''} ${demo ? 'demo' : ''}`}>
                <div className="rank-num">{rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}</div>
                <div className="rank-av">{r.av}</div>
                <div className="rank-name">{r.me ? `${r.name} (kamu)` : r.name}</div>
                <div className="rank-xp">{r.xp} XP</div>
              </div>
              {rank === 3 && <div className="promo-line"><span>▲ zona promosi</span></div>}
              {rank === total - 2 && <div className="demo-line"><span>▼ zona degradasi</span></div>}
            </div>
          )
        })}
        <p className="muted center mt-16" style={{ fontSize: 12 }}>
          Bersaing dengan {total - 1} pembelajar lain. Dapatkan XP dari lesson untuk naik peringkat!
        </p>
      </div>
    </div>
  )
}
