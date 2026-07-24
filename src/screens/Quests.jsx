import { useGame } from '../state/GameContext.jsx'
import { ACHIEVEMENTS } from '../data/meta.js'
import { sfx } from '../state/sound.js'

function statValue(state, stat) {
  const s = state.stats
  const map = {
    lessonsDone: s.lessonsDone, perfectLessons: s.perfectLessons, bossesBeaten: s.bossesBeaten,
    wordsMastered: s.wordsMastered, totalGems: s.totalGems, promotions: s.promotions,
    streak: state.streak, totalXp: state.xp,
  }
  return map[stat] ?? 0
}

export default function Quests() {
  const { state, dispatch } = useGame()

  const questVal = (key) => ({
    lessonsToday: state.today.lessonsToday,
    xpToday: state.today.xpToday,
    perfectToday: state.today.perfectToday,
    correctToday: state.today.correctToday,
  }[key] ?? 0)

  const claim = (q) => { sfx.gem(); dispatch({ type: 'CLAIM_QUEST', questId: q.id }) }

  const unlockedCount = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length

  return (
    <div className="screen pad">
      {/* Daily Quests */}
      <div className="row-between mb-8">
        <h2 style={{ fontSize: 22 }}>Misi Harian</h2>
        <span className="chip" style={{ background: 'var(--blue-soft)', color: 'var(--blue-dark)' }}>🔄 reset tiap hari</span>
      </div>
      <div className="card">
        {state.today.quests.map((q) => {
          const val = Math.min(q.target, questVal(q.key))
          const pct = Math.round((val / q.target) * 100)
          const complete = val >= q.target
          return (
            <div key={q.id} className={`quest ${complete ? 'done' : ''}`}>
              <div className="quest-ic">{q.icon}</div>
              <div className="quest-info">
                <h4>{q.name}</h4>
                <div className="quest-bar">
                  <i style={{ width: pct + '%' }} />
                  <span>{val}/{q.target}</span>
                </div>
              </div>
              {q.claimed ? (
                <span className="ach-done-check">✓</span>
              ) : complete ? (
                <button className="buy-btn" onClick={() => claim(q)}>+{q.reward} 💎</button>
              ) : (
                <div className="quest-reward">💎{q.reward}</div>
              )}
            </div>
          )
        })}
      </div>

      {/* Achievements */}
      <div className="row-between mb-8 mt-24">
        <h2 style={{ fontSize: 22 }}>Pencapaian</h2>
        <span className="chip">{unlockedCount}/{ACHIEVEMENTS.length}</span>
      </div>
      <div className="card">
        {ACHIEVEMENTS.map((a) => {
          const unlocked = !!state.achievements[a.id]
          const val = Math.min(a.target, statValue(state, a.stat))
          const pct = Math.round((val / a.target) * 100)
          return (
            <div key={a.id} className="ach-item">
              <div className={`ach-badge ${unlocked ? '' : 'locked'}`} style={unlocked ? { background: 'var(--yellow-soft)' } : undefined}>
                {a.icon}
              </div>
              <div className="ach-info">
                <h4>{a.name} {unlocked && <span className="ach-done-check">✓</span>}</h4>
                <p>{a.desc}</p>
                {!unlocked && (
                  <div className="ach-bar"><i style={{ width: pct + '%' }} /></div>
                )}
              </div>
              {!unlocked && <div className="muted" style={{ fontSize: 12, fontWeight: 800 }}>{val}/{a.target}</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
