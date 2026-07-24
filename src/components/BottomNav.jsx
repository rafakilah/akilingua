import { sfx } from '../state/sound.js'

const TABS = [
  { id: 'home', ic: '🏠', label: 'Belajar' },
  { id: 'practice', ic: '🎯', label: 'Latihan' },
  { id: 'league', ic: '🏆', label: 'Liga' },
  { id: 'quests', ic: '📋', label: 'Misi' },
  { id: 'profile', ic: '👤', label: 'Profil' },
]

export default function BottomNav({ tab, setTab }) {
  return (
    <nav className="bottomnav">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`navbtn ${tab === t.id ? 'active' : ''}`}
          onClick={() => { sfx.tap(); setTab(t.id) }}
        >
          <span className="ic">{t.ic}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
