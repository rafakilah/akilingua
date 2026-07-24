import { useMemo } from 'react'

const COLORS = ['#58cc02', '#ffc800', '#1cb0f6', '#ff4b4b', '#ce82ff', '#ff9600', '#ff86d0']

/* Ledakan confetti. Render sesaat lalu induk melepasnya. */
export default function Confetti({ count = 90 }) {
  const pieces = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.4,
      dur: 1.6 + Math.random() * 1.4,
      color: COLORS[i % COLORS.length],
      size: 7 + Math.random() * 8,
      rot: Math.random() * 360,
      round: Math.random() > 0.6,
    })), [count])

  return (
    <div className="confetti-layer">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left + '%',
            width: p.size,
            height: p.round ? p.size : p.size * 1.4,
            background: p.color,
            borderRadius: p.round ? '50%' : 2,
            animationDelay: p.delay + 's',
            animationDuration: p.dur + 's',
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </div>
  )
}
