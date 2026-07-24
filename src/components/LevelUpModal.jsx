/* Modal naik level dengan efek cahaya berputar. */
export default function LevelUpModal({ level, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="levelup-badge">
          <span style={{ position: 'relative', zIndex: 2 }}>{level}</span>
        </div>
        <h2 style={{ color: 'var(--yellow-dark)' }}>Naik Level!</h2>
        <p>Kamu sekarang <b>Level {level}</b>. Otakmu makin tajam! 🧠✨</p>
        <button className="btn btn--gold" onClick={onClose}>Mantap!</button>
      </div>
    </div>
  )
}
