import { useMemo, useRef, useEffect } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { COURSES } from '../data/courses.js'
import { GOALS } from '../data/meta.js'
import { sfx } from '../state/sound.js'

function Node({ node, isBoss, status, offset, stars, onClick }) {
  const cls = `node-btn ${isBoss ? 'node--boss' : ''} ${status === 'locked' ? 'node--locked' : status === 'current' ? 'node--current' : 'node--done'}`
  const icon = status === 'locked'
    ? '🔒'
    : isBoss
      ? (node.mob || '👹')
      : status === 'done' ? '✓' : '★'
  return (
    <div className="node-row">
      <div className="node" style={{ transform: `translateX(${offset}px)` }}>
        <button className={cls} onClick={onClick} aria-label={node.title}>
          {icon}
          {status === 'done' && stars >= 3 && <span className="node-crown">👑</span>}
        </button>
      </div>
    </div>
  )
}

export default function Home({ onStart }) {
  const { state, addToast } = useGame()
  const course = COURSES[state.profile.lang]
  const completed = state.progress[state.profile.lang]?.completed || {}
  const goal = GOALS.find((g) => g.id === state.profile.goalId) || GOALS[1]
  const goalPct = Math.min(100, Math.round((state.today.xpToday / state.profile.goalXp) * 100))
  const currentRef = useRef(null)

  // Susun daftar node global untuk menentukan urutan unlock
  const flat = useMemo(() => {
    const arr = []
    course.units.forEach((u, ui) => {
      u.lessons.forEach((l) => arr.push({ node: l, isBoss: false, unit: u, ui }))
      arr.push({ node: u.boss, isBoss: true, unit: u, ui })
    })
    return arr
  }, [course])

  const currentIndex = flat.findIndex((f) => !completed[f.node.id])
  const curIdx = currentIndex === -1 ? flat.length : currentIndex

  useEffect(() => {
    const t = setTimeout(() => currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300)
    return () => clearTimeout(t)
  }, [])

  const start = (f, gi) => {
    if (gi > curIdx) { sfx.tap(); addToast('Selesaikan lesson sebelumnya dulu! 🔒', 'warn'); return }
    if (state.hearts <= 0) { addToast('Nyawa habis! Pulihkan dulu ❤️', 'warn'); return }
    sfx.tap()
    onStart(state.profile.lang, f.node, f.isBoss)
  }

  let gi = -1
  return (
    <div className="screen">
      {/* Kartu target harian */}
      <div className="pad" style={{ paddingBottom: 0 }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14 }}>
          <div style={{ position: 'relative', width: 52, height: 52 }}>
            <svg width="52" height="52" viewBox="0 0 52 52" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="26" cy="26" r="22" fill="none" stroke="var(--gray-light)" strokeWidth="7" />
              <circle cx="26" cy="26" r="22" fill="none" stroke="var(--yellow)" strokeWidth="7" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 22} strokeDashoffset={2 * Math.PI * 22 * (1 - goalPct / 100)}
                style={{ transition: 'stroke-dashoffset 0.6s' }} />
            </svg>
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{goal.icon}</span>
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: 16 }}>Target Harian</h4>
            <p className="muted" style={{ fontSize: 13 }}>{state.today.xpToday} / {state.profile.goalXp} XP hari ini</p>
          </div>
          <div style={{ fontWeight: 900, color: 'var(--yellow-dark)', fontSize: 20 }}>{goalPct}%</div>
        </div>
      </div>

      <div className="path">
        {course.units.map((u) => {
          const unitNodes = [...u.lessons.map((l) => ({ node: l, isBoss: false })), { node: u.boss, isBoss: true }]
          const unitStartGi = gi + 1
          return (
            <div key={u.id} style={{ width: '100%' }}>
              <div className="unit-banner" style={{ background: u.color, boxShadow: `0 4px 0 ${u.colorShadow}` }}>
                <div>
                  <p>{u.subtitle}</p>
                  <h3>{u.title}</h3>
                </div>
                <div style={{ fontSize: 34 }}>{u.icon}</div>
              </div>

              {unitNodes.map((f, li) => {
                gi++
                const thisGi = gi
                const status = completed[f.node.id] ? 'done' : thisGi === curIdx ? 'current' : thisGi < curIdx ? 'done' : 'locked'
                const offset = Math.sin((thisGi - unitStartGi) * 0.9 + 0.4) * 66
                const stars = completed[f.node.id]?.stars || 0
                return (
                  <div key={f.node.id} ref={status === 'current' ? currentRef : null}>
                    <Node
                      node={f.node} isBoss={f.isBoss} status={status} offset={offset} stars={stars}
                      onClick={() => start(f, thisGi)}
                    />
                    {f.isBoss && (
                      <p className="center muted" style={{ fontSize: 11, marginTop: -2, marginBottom: 6 }}>⚔️ BOSS BATTLE</p>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}

        {curIdx >= flat.length && (
          <div className="center-col pad" style={{ marginTop: 10 }}>
            <div style={{ fontSize: 46 }}>🏆</div>
            <h3 style={{ color: 'var(--green)' }}>Semua unit selesai!</h3>
            <p className="muted">Kamu menyelesaikan {course.name}. Luar biasa!</p>
          </div>
        )}
      </div>
    </div>
  )
}
