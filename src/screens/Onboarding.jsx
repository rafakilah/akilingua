import { useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { COURSE_LIST } from '../data/courses.js'
import { LEVELS, GOALS, AVATARS } from '../data/meta.js'
import Mascot from '../components/Mascot.jsx'
import { sfx } from '../state/sound.js'

export default function Onboarding() {
  const { dispatch } = useGame()
  const [step, setStep] = useState(0)
  const [lang, setLang] = useState(null)
  const [level, setLevel] = useState(null)
  const [goal, setGoal] = useState(null)
  const [avatar, setAvatar] = useState(null)

  const steps = ['welcome', 'lang', 'level', 'goal', 'avatar']
  const canNext =
    step === 0 || (step === 1 && lang) || (step === 2 && level) || (step === 3 && goal) || (step === 4 && avatar)

  const next = () => {
    sfx.tap()
    if (step < steps.length - 1) { setStep(step + 1); return }
    const g = GOALS.find((x) => x.id === goal)
    dispatch({
      type: 'ONBOARD',
      payload: { lang, level, goalId: goal, goalXp: g.xp, avatar },
    })
  }

  return (
    <div className="onb">
      <div className="onb-progress">
        {steps.map((s, i) => <i key={s} className={i <= step ? 'on' : ''} />)}
      </div>

      <div className="onb-body">
        {step === 0 && (
          <div className="center-col grow" style={{ justifyContent: 'center', gap: 14 }}>
            <Mascot mood="cheer" size={150} />
            <h1 style={{ fontSize: 30, color: 'var(--green)' }}>AkiLingua</h1>
            <p className="muted" style={{ fontSize: 16, maxWidth: 300 }}>
              Belajar bahasa jadi seru lewat permainan. Kumpulkan XP, jaga streak, dan taklukkan boss!
            </p>
            <div className="speech-bubble mt-16">Hai! Aku Kiko 🦉 Ayo mulai petualanganmu!</div>
          </div>
        )}

        {step === 1 && (
          <>
            <h2 style={{ fontSize: 24, marginBottom: 6 }}>Mau belajar apa?</h2>
            <p className="muted mb-24">Pilih bahasa yang ingin kamu kuasai.</p>
            {COURSE_LIST.map((c) => (
              <button key={c.id} className={`select-card ${lang === c.id ? 'on' : ''}`} onClick={() => { sfx.select(); setLang(c.id) }}>
                <span className="big-ic">{c.flag}</span>
                <div><h4>{c.name}</h4><p>{c.units.length} unit · {c.units.reduce((a, u) => a + u.lessons.length, 0)} lesson</p></div>
              </button>
            ))}
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={{ fontSize: 24, marginBottom: 6 }}>Seberapa jauh kemampuanmu?</h2>
            <p className="muted mb-24">Kami akan menyesuaikan materinya.</p>
            {LEVELS.map((l) => (
              <button key={l.id} className={`select-card ${level === l.id ? 'on' : ''}`} onClick={() => { sfx.select(); setLevel(l.id) }}>
                <span className="big-ic">{l.icon}</span>
                <div><h4>{l.label}</h4><p>{l.desc}</p></div>
              </button>
            ))}
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={{ fontSize: 24, marginBottom: 6 }}>Target harianmu?</h2>
            <p className="muted mb-24">Konsistensi lebih penting dari durasi.</p>
            {GOALS.map((g) => (
              <button key={g.id} className={`select-card ${goal === g.id ? 'on' : ''}`} onClick={() => { sfx.select(); setGoal(g.id) }}>
                <span className="big-ic">{g.icon}</span>
                <div><h4>{g.label} · {g.xp} XP</h4><p>{g.desc}</p></div>
              </button>
            ))}
          </>
        )}

        {step === 4 && (
          <>
            <h2 style={{ fontSize: 24, marginBottom: 6 }}>Pilih avatarmu!</h2>
            <p className="muted mb-24">Bisa diganti nanti di profil.</p>
            <div className="avatar-grid">
              {AVATARS.map((a) => (
                <button key={a} className={`avatar-pick ${avatar === a ? 'on' : ''}`} onClick={() => { sfx.select(); setAvatar(a) }}>{a}</button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="onb-foot">
        <button className="btn" disabled={!canNext} onClick={next}>
          {step === steps.length - 1 ? 'Mulai Belajar!' : 'Lanjut'}
        </button>
      </div>
    </div>
  )
}
