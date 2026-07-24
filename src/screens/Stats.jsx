import { useGame } from '../state/GameContext.jsx'
import { levelFromXp } from '../state/gameReducer.js'
import { last7Days } from '../state/dateUtils.js'

export default function Stats({ onBack }) {
  const { state } = useGame()
  const days = last7Days()
  const data = days.map((d) => ({ ...d, xp: state.stats.xpHistory[d.date] || 0 }))
  const maxXp = Math.max(10, ...data.map((d) => d.xp))
  const weekTotal = data.reduce((a, d) => a + d.xp, 0)
  const lv = levelFromXp(state.xp)
  const estMin = Math.round(state.stats.lessonsDone * 1.8)

  return (
    <div className="lesson">
      <div className="lesson-head" style={{ paddingBottom: 12 }}>
        <button className="close-x" onClick={onBack}>✕</button>
        <h2 style={{ flex: 1, fontSize: 22 }}>Statistik</h2>
      </div>
      <div className="lesson-body">
        {/* Grafik XP mingguan */}
        <div className="card mb-16">
          <div className="row-between mb-8">
            <h4 style={{ fontSize: 16 }}>XP 7 Hari Terakhir</h4>
            <span className="chip" style={{ background: 'var(--green-bg)', color: 'var(--green-dark)' }}>Total {weekTotal}</span>
          </div>
          <div className="bars">
            {data.map((d, i) => (
              <div key={i} className="bar-col">
                <span className="bar-val">{d.xp > 0 ? d.xp : ''}</span>
                <div className={`bar ${i === data.length - 1 ? 'today' : ''}`} style={{ height: `${(d.xp / maxXp) * 100}%` }} />
                <span className="bar-lbl">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="stat-cards">
          <div className="stat-box"><span className="sic">⭐</span><div><div className="sval">{lv.level}</div><div className="slbl">Level</div></div></div>
          <div className="stat-box"><span className="sic">⚡</span><div><div className="sval">{state.xp}</div><div className="slbl">Total XP</div></div></div>
          <div className="stat-box"><span className="sic">🔥</span><div><div className="sval">{state.streak}</div><div className="slbl">Streak</div></div></div>
          <div className="stat-box"><span className="sic">📚</span><div><div className="sval">{state.stats.lessonsDone}</div><div className="slbl">Lesson selesai</div></div></div>
          <div className="stat-box"><span className="sic">🧠</span><div><div className="sval">{state.stats.wordsMastered}</div><div className="slbl">Kata dikuasai</div></div></div>
          <div className="stat-box"><span className="sic">✨</span><div><div className="sval">{state.stats.perfectLessons}</div><div className="slbl">Lesson sempurna</div></div></div>
          <div className="stat-box"><span className="sic">⚔️</span><div><div className="sval">{state.stats.bossesBeaten}</div><div className="slbl">Boss dikalahkan</div></div></div>
          <div className="stat-box"><span className="sic">⏱️</span><div><div className="sval">{estMin}<span style={{ fontSize: 13 }}>m</span></div><div className="slbl">Estimasi waktu</div></div></div>
        </div>
      </div>
    </div>
  )
}
