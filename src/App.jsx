import { useState, useMemo } from 'react'
import { useGame } from './state/GameContext.jsx'
import { COURSES, COURSE_LIST } from './data/courses.js'
import { sfx } from './state/sound.js'

import TopBar from './components/TopBar.jsx'
import BottomNav from './components/BottomNav.jsx'
import Lesson from './components/Lesson.jsx'
import Onboarding from './screens/Onboarding.jsx'
import Home from './screens/Home.jsx'
import PracticeHub from './screens/PracticeHub.jsx'
import League from './screens/League.jsx'
import Quests from './screens/Quests.jsx'
import Profile from './screens/Profile.jsx'
import Shop from './screens/Shop.jsx'
import Stats from './screens/Stats.jsx'

function ToastLayer({ toasts }) {
  return (
    <div className="toast-layer">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type ? 'toast--' + t.type : ''}`}>
          {t.icon && <span>{t.icon}</span>}{t.text}
        </div>
      ))}
    </div>
  )
}

function LangPicker({ current, onPick, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Pilih Bahasa</h2>
        <p>Ganti bahasa yang sedang kamu pelajari.</p>
        {COURSE_LIST.map((c) => (
          <button key={c.id} className={`select-card ${current === c.id ? 'on' : ''}`}
            onClick={() => { sfx.select(); onPick(c.id); onClose() }}>
            <span className="big-ic">{c.flag}</span>
            <div><h4>{c.name}</h4><p>{c.units.length} unit</p></div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const { state, dispatch, toasts } = useGame()
  const [tab, setTab] = useState('home')
  const [lesson, setLesson] = useState(null)
  const [sub, setSub] = useState(null)
  const [langPicker, setLangPicker] = useState(false)

  const vocabMap = useMemo(() => {
    if (!lesson) return {}
    return Object.fromEntries(COURSES[lesson.courseId].vocab.map((v) => [v.w, v.t]))
  }, [lesson])

  if (!state.onboarded) return <Onboarding />

  const startLesson = (courseId, node, isBoss) => { setSub(null); setLesson({ courseId, node, isBoss }) }

  return (
    <div className="app-shell">
      <TopBar onFlag={() => setLangPicker(true)} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {tab === 'home' && <Home onStart={startLesson} />}
        {tab === 'practice' && <PracticeHub startLesson={startLesson} />}
        {tab === 'league' && <League />}
        {tab === 'quests' && <Quests />}
        {tab === 'profile' && <Profile onOpenShop={() => setSub('shop')} onOpenStats={() => setSub('stats')} />}
      </div>

      <BottomNav tab={tab} setTab={setTab} />

      {lesson && (
        <Lesson
          node={lesson.node}
          courseId={lesson.courseId}
          isBoss={lesson.isBoss}
          ttsLang={COURSES[lesson.courseId].ttsLang}
          vocabMap={vocabMap}
          onExit={() => setLesson(null)}
        />
      )}
      {sub === 'shop' && <Shop onBack={() => setSub(null)} />}
      {sub === 'stats' && <Stats onBack={() => setSub(null)} />}
      {langPicker && (
        <LangPicker current={state.profile.lang} onClose={() => setLangPicker(false)}
          onPick={(id) => dispatch({ type: 'SET_LANG', lang: id })} />
      )}

      <ToastLayer toasts={toasts} />
    </div>
  )
}
