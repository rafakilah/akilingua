import Mascot from './Mascot.jsx'

/* Layar hasil setelah lesson selesai. */
export default function LessonComplete({ reward, perfect, isBoss, accuracy, combo, onContinue }) {
  return (
    <div className="lesson">
      <div className="lesson-body center-col" style={{ justifyContent: 'center', gap: 8, paddingTop: 40 }}>
        <Mascot mood="cheer" size={140} />
        <h1 style={{ fontSize: 30, color: 'var(--yellow-dark)', marginTop: 6 }}>
          {isBoss ? 'Boss Dikalahkan!' : perfect ? 'Sempurna!' : 'Lesson Selesai!'}
        </h1>
        <p className="muted" style={{ fontSize: 15 }}>
          {perfect ? 'Tanpa satu kesalahan pun! 🌟' : 'Kerja bagus, terus lanjut! 💪'}
        </p>

        <div className="reward-row mt-24">
          <div className="reward-pill gold">⚡ +{reward.xpEarned} XP{reward.usedBoost && ' 🔥'}</div>
          <div className="reward-pill blue">💎 +{reward.gemsEarned}</div>
          <div className="reward-pill orange">🎯 {accuracy}%</div>
        </div>

        {perfect && <div className="chip" style={{ background: 'var(--green-bg)', color: 'var(--green-dark)' }}>✨ Bonus Sempurna +5 💎</div>}
        {combo > 3 && <div className="chip" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}>🔥 Combo tertinggi: {combo}</div>}
      </div>

      <div className="lesson-foot">
        <button className="btn" onClick={onContinue}>Lanjutkan</button>
      </div>
    </div>
  )
}
