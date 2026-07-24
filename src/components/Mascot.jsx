/* Maskot "Kiko" — burung hantu hijau dengan beberapa ekspresi.
   mood: idle | happy | sad | cheer | surprised */
export default function Mascot({ mood = 'idle', size = 120 }) {
  const animClass =
    mood === 'happy' ? 'mascot--happy'
      : mood === 'sad' ? 'mascot--sad'
        : mood === 'cheer' ? 'mascot--cheer'
          : 'mascot--idle'

  // Bentuk mata & mulut per mood
  const eyes = () => {
    if (mood === 'sad') {
      return (
        <>
          <ellipse cx="38" cy="45" rx="11" ry="11" fill="#fff" />
          <ellipse cx="62" cy="45" rx="11" ry="11" fill="#fff" />
          <circle cx="38" cy="49" r="5.5" fill="#3b3b3b" />
          <circle cx="62" cy="49" r="5.5" fill="#3b3b3b" />
          <path d="M28 36 Q38 32 47 37" stroke="#3a8a02" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M53 37 Q62 32 72 36" stroke="#3a8a02" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M42 68 Q50 62 58 68" stroke="#ff9600" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="30" cy="58" r="3.2" fill="#8fd3ff" />
        </>
      )
    }
    if (mood === 'surprised') {
      return (
        <>
          <ellipse cx="38" cy="44" rx="13" ry="13" fill="#fff" />
          <ellipse cx="62" cy="44" rx="13" ry="13" fill="#fff" />
          <circle cx="38" cy="44" r="6.5" fill="#3b3b3b" />
          <circle cx="62" cy="44" r="6.5" fill="#3b3b3b" />
          <circle cx="40" cy="42" r="2" fill="#fff" />
          <circle cx="64" cy="42" r="2" fill="#fff" />
          <ellipse cx="50" cy="66" rx="6" ry="8" fill="#c0521f" />
        </>
      )
    }
    if (mood === 'happy' || mood === 'cheer') {
      return (
        <>
          <ellipse cx="38" cy="44" rx="12" ry="12" fill="#fff" />
          <ellipse cx="62" cy="44" rx="12" ry="12" fill="#fff" />
          <path d="M31 45 Q38 37 45 45" stroke="#3b3b3b" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M55 45 Q62 37 69 45" stroke="#3b3b3b" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M40 63 Q50 74 60 63" stroke="#ff9600" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <circle cx="27" cy="56" r="4" fill="#ff9db0" opacity="0.8" />
          <circle cx="73" cy="56" r="4" fill="#ff9db0" opacity="0.8" />
        </>
      )
    }
    // idle
    return (
      <>
        <ellipse cx="38" cy="44" rx="12" ry="12" fill="#fff" />
        <ellipse cx="62" cy="44" rx="12" ry="12" fill="#fff" />
        <circle cx="39" cy="46" r="6" fill="#3b3b3b" />
        <circle cx="61" cy="46" r="6" fill="#3b3b3b" />
        <circle cx="41" cy="44" r="2" fill="#fff" />
        <circle cx="63" cy="44" r="2" fill="#fff" />
        <path d="M43 62 Q50 68 57 62" stroke="#ff9600" strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    )
  }

  return (
    <span className={`mascot-wrap ${animClass}`} style={{ width: size, height: size, display: 'inline-block' }}>
      <svg className="mascot-svg" width={size} height={size} viewBox="0 0 100 100">
        {/* lengan saat cheer */}
        {mood === 'cheer' && (
          <>
            <path d="M18 52 Q6 40 12 30" stroke="#58cc02" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M82 52 Q94 40 88 30" stroke="#58cc02" strokeWidth="8" fill="none" strokeLinecap="round" />
          </>
        )}
        {/* telinga / jambul */}
        <path d="M30 24 Q34 10 45 20" stroke="#58cc02" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M70 24 Q66 10 55 20" stroke="#58cc02" strokeWidth="7" fill="none" strokeLinecap="round" />
        {/* badan */}
        <ellipse cx="50" cy="56" rx="35" ry="33" fill="#58cc02" />
        <ellipse cx="50" cy="63" rx="24" ry="21" fill="#e8ffd0" />
        {/* mata + mulut */}
        {eyes()}
        {/* kaki */}
        <path d="M40 88 l-4 6 M44 89 l0 6 M48 89 l4 6" stroke="#ff9600" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M60 88 l4 6 M56 89 l0 6 M52 89 l-4 6" stroke="#ff9600" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  )
}
