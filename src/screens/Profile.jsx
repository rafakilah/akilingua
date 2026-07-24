import { useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { levelFromXp } from '../state/gameReducer.js'
import { LEAGUES, SHOP_ITEMS, ACHIEVEMENTS, AVATARS } from '../data/meta.js'
import { COURSE_LIST } from '../data/courses.js'
import { setMuted, isMuted, sfx } from '../state/sound.js'

const COSMETIC_EMOJI = { outfit_hat: '🎩', outfit_glasses: '🕶️', outfit_crown: '👑' }

export default function Profile({ onOpenShop, onOpenStats }) {
  const { state, dispatch, reset } = useGame()
  const [muted, setMutedState] = useState(isMuted())
  const [pickAvatar, setPickAvatar] = useState(false)
  const lv = levelFromXp(state.xp)
  const tier = LEAGUES[state.league.tier]
  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length
  const cosmetic = state.equipped ? COSMETIC_EMOJI[state.equipped] : null

  const toggleMute = () => { const m = !muted; setMuted(m); setMutedState(m); if (!m) sfx.select() }

  return (
    <div className="screen">
      <div className="profile-hero">
        <div style={{ position: 'relative', width: 96, margin: '0 auto' }}>
          <div className="profile-av">{state.profile.avatar}</div>
          {cosmetic && <span style={{ position: 'absolute', top: -6, right: 8, fontSize: 34 }}>{cosmetic}</span>}
        </div>
        <button className="chip mt-8" onClick={() => setPickAvatar((v) => !v)}>✏️ Ganti Avatar</button>

        {pickAvatar && (
          <div className="avatar-grid" style={{ marginTop: 12 }}>
            {AVATARS.map((a) => (
              <button key={a} className={`avatar-pick ${state.profile.avatar === a ? 'on' : ''}`}
                onClick={() => { sfx.select(); dispatch({ type: 'ONBOARD', payload: { ...state.profile, avatar: a } }) }}>{a}</button>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: 24, marginTop: 10 }}>{state.profile.name}</h2>
        <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 4 }}>
          <span className="chip" style={{ background: 'var(--yellow-soft)', color: 'var(--yellow-dark)' }}>⭐ Level {lv.level}</span>
          <span className="chip" style={{ background: 'var(--blue-soft)', color: 'var(--blue-dark)' }}>{tier.icon} Liga {tier.name}</span>
        </div>

        {/* XP progress ke level berikutnya */}
        <div style={{ padding: '14px 20px 0' }}>
          <div className="row-between" style={{ fontSize: 12, marginBottom: 4 }}>
            <span className="muted">Level {lv.level}</span>
            <span className="muted">{lv.into} / {lv.need} XP</span>
          </div>
          <div className="lesson-progress" style={{ height: 12 }}>
            <i style={{ width: (lv.into / lv.need) * 100 + '%' }} />
          </div>
        </div>
      </div>

      <div className="pad" style={{ paddingTop: 0 }}>
        <div className="stat-cards mb-16">
          <div className="stat-box"><span className="sic">🔥</span><div><div className="sval">{state.streak}</div><div className="slbl">Hari streak</div></div></div>
          <div className="stat-box"><span className="sic">⚡</span><div><div className="sval">{state.xp}</div><div className="slbl">Total XP</div></div></div>
          <div className="stat-box"><span className="sic">💎</span><div><div className="sval">{state.gems}</div><div className="slbl">Gems</div></div></div>
          <div className="stat-box"><span className="sic">🧊</span><div><div className="sval">{state.streakFreezes}</div><div className="slbl">Streak freeze</div></div></div>
        </div>

        <button className="btn btn--blue mb-8" onClick={onOpenShop}>🛒 Toko</button>
        <button className="btn btn--ghost mb-8" onClick={onOpenStats}>📊 Statistik Lengkap</button>

        <div className="section-title">Pengaturan</div>
        <div className="card">
          <div className="row-between" style={{ padding: '6px 0' }}>
            <span>🔊 Efek Suara</span>
            <button className="chip" onClick={toggleMute} style={{ background: muted ? 'var(--gray-lighter)' : 'var(--green-bg)', color: muted ? 'var(--gray)' : 'var(--green-dark)' }}>
              {muted ? 'Mati' : 'Nyala'}
            </button>
          </div>
          <div className="row-between" style={{ padding: '6px 0', borderTop: '1px solid var(--border)' }}>
            <span>🌐 Bahasa</span>
            <div className="row gap-8">
              {COURSE_LIST.map((c) => (
                <button key={c.id} className={`lang-tab ${state.profile.lang === c.id ? 'on' : ''}`}
                  onClick={() => { sfx.select(); dispatch({ type: 'SET_LANG', lang: c.id }) }}>{c.flag}</button>
              ))}
            </div>
          </div>
          <div className="row-between" style={{ padding: '6px 0', borderTop: '1px solid var(--border)' }}>
            <span>🏁 Simulasi akhir minggu liga</span>
            <button className="chip" style={{ background: 'var(--purple)', color: '#fff' }}
              onClick={() => { sfx.gem(); dispatch({ type: 'SIM_WEEK_END' }) }}>Jalankan</button>
          </div>
          <div className="row-between" style={{ padding: '6px 0', borderTop: '1px solid var(--border)' }}>
            <span>🗑️ Reset semua progres</span>
            <button className="chip" style={{ background: 'var(--red-soft)', color: 'var(--red-dark)' }}
              onClick={() => { if (confirm('Yakin mau reset semua progres? Tindakan ini tidak bisa dibatalkan.')) reset() }}>Reset</button>
          </div>
        </div>

        <p className="muted center mt-24 mb-16" style={{ fontSize: 12 }}>
          🏅 {unlocked}/{ACHIEVEMENTS.length} pencapaian terbuka · AkiLingua v1.0
        </p>
      </div>
    </div>
  )
}
