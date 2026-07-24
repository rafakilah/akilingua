import { useMemo } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { COURSES } from '../data/courses.js'
import Mascot from '../components/Mascot.jsx'
import { sfx } from '../state/sound.js'

// Bangun sesi latihan (mini-lesson) dari kata terlemah (spaced repetition)
export function buildPracticeNode(state, course) {
  const srsEntries = Object.entries(state.srs)
    .filter(([, v]) => v.t) // hanya yang punya arti
    .map(([w, v]) => ({ w, t: v.t, level: v.level, wrong: v.wrong }))

  // Gabungkan dengan kosakata kursus bila belum cukup
  const pool = [...srsEntries]
  if (pool.length < 6) {
    for (const v of course.vocab) {
      if (!pool.find((p) => p.w === v.w)) pool.push({ w: v.w, t: v.t, level: 0, wrong: 0 })
      if (pool.length >= 8) break
    }
  }
  // Prioritaskan level rendah & sering salah
  pool.sort((a, b) => a.level - b.level || b.wrong - a.wrong)
  const chosen = pool.slice(0, 6)
  const meanings = [...new Set(pool.map((p) => p.t))]

  const exercises = []
  // 1 exercise match bila cukup
  if (chosen.length >= 4) {
    exercises.push({
      id: 'prac-match', type: 'match', q: 'Cocokkan kata yang perlu diulang', time: 40,
      pairs: chosen.slice(0, 5).map((c) => ({ a: c.w, b: c.t })),
    })
  }
  // Sisanya pilihan ganda arti
  chosen.forEach((c, i) => {
    const distract = meanings.filter((m) => m !== c.t).sort(() => Math.random() - 0.5).slice(0, 3)
    const opts = [c.t, ...distract].sort(() => Math.random() - 0.5)
    exercises.push({
      id: 'prac-mc-' + i, type: 'mc', q: `Apa arti "${c.w}"?`,
      options: opts, answer: opts.indexOf(c.t),
    })
  })

  return { id: 'practice-' + Date.now(), title: 'Latihan', xp: 10, exercises }
}

export default function PracticeHub({ startLesson }) {
  const { state, addToast } = useGame()
  const course = COURSES[state.profile.lang]

  const words = useMemo(() => Object.entries(state.srs)
    .map(([w, v]) => ({ w, ...v }))
    .sort((a, b) => a.level - b.level || b.wrong - a.wrong), [state.srs])

  const needReview = words.filter((w) => w.level < 2).length
  const mastered = words.filter((w) => w.level >= 2).length

  const start = () => {
    if (state.hearts <= 0) { addToast('Nyawa habis! Pulihkan dulu ❤️', 'warn'); return }
    sfx.tap()
    const node = buildPracticeNode(state, course)
    startLesson(state.profile.lang, node, false)
  }

  return (
    <div className="screen pad">
      <div className="center-col mb-16">
        <Mascot mood="idle" size={90} />
        <h2 style={{ fontSize: 24 }}>Practice Hub</h2>
        <p className="muted center" style={{ fontSize: 14 }}>Ulangi kata yang sering salah dengan sistem pengulangan berjarak.</p>
      </div>

      <div className="stat-cards mb-16">
        <div className="stat-box"><span className="sic">🔁</span><div><div className="sval">{needReview}</div><div className="slbl">Perlu diulang</div></div></div>
        <div className="stat-box"><span className="sic">🧠</span><div><div className="sval">{mastered}</div><div className="slbl">Dikuasai</div></div></div>
      </div>

      <button className="btn btn--gold mb-24" onClick={start}>⚡ Mulai Latihan (+10 XP)</button>

      <div className="section-title">Kosakatamu</div>
      {words.length === 0 ? (
        <div className="card center">
          <p className="muted">Belum ada kata. Selesaikan beberapa lesson dulu, lalu kata-katanya muncul di sini untuk diulang!</p>
        </div>
      ) : (
        words.map((w) => (
          <div key={w.w} className="word-chip">
            <div>
              <div className="wl">{w.w}</div>
              <div className="wt">{w.t || '—'}</div>
            </div>
            <div className="row gap-8">
              <span className="wt" style={{ fontSize: 11 }}>
                {w.level >= 3 ? 'Mahir' : w.level === 2 ? 'Baik' : w.level === 1 ? 'Belajar' : 'Baru'}
              </span>
              <span className={`srs-dot srs-${w.level}`} />
            </div>
          </div>
        ))
      )}
    </div>
  )
}
