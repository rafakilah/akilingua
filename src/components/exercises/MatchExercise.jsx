import { useEffect, useMemo, useRef, useState } from 'react'
import { sfx } from '../../state/sound.js'

const shuffle = (a) => {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[arr[i], arr[j]] = [arr[j], arr[i]] }
  return arr
}

/* Cocokkan pasangan dengan timer. Tipe "auto": memanggil onComplete saat selesai. */
export default function MatchExercise({ ex, onComplete, ttsLang }) {
  const pairs = ex.pairs
  const left = useMemo(() => shuffle(pairs.map((p, i) => ({ key: i, text: p.a }))), [ex.id]) // eslint-disable-line
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ key: i, text: p.b }))), [ex.id]) // eslint-disable-line

  const [matched, setMatched] = useState(() => new Set())
  const [picked, setPicked] = useState(null) // {side, key}
  const [miss, setMiss] = useState(null) // {side, key} untuk animasi shake
  const [timeLeft, setTimeLeft] = useState(ex.time || 30)
  const wrongPairs = useRef(new Set())
  const done = useRef(false)

  const finish = (correct) => {
    if (done.current) return
    done.current = true
    const words = pairs.map((p, i) => ({ word: p.a, t: p.b, correct: correct && !wrongPairs.current.has(i) }))
    onComplete({ correct, words })
  }

  // Timer (hitung mundur murni; penyelesaian ditangani di effect terpisah)
  useEffect(() => {
    const iv = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => clearInterval(iv)
  }, [])

  // Waktu habis -> selesai (di luar fase render, hindari warning setState)
  useEffect(() => {
    if (timeLeft === 0) finish(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft])

  const pick = (side, key) => {
    if (done.current || matched.has(key)) return
    if (!picked) { setPicked({ side, key }); sfx.select(); return }
    if (picked.side === side) { setPicked({ side, key }); sfx.select(); return }
    // sisi berlawanan -> cek cocok
    if (picked.key === key) {
      const next = new Set(matched); next.add(key)
      setMatched(next); setPicked(null); sfx.correct()
      if (next.size === pairs.length) setTimeout(() => finish(true), 350)
    } else {
      wrongPairs.current.add(key); wrongPairs.current.add(picked.key)
      setMiss({ a: key, b: picked.key }); sfx.wrong()
      setTimeout(() => setMiss(null), 400)
      setPicked(null)
    }
  }

  const tileCls = (side, key) => {
    let c = 'match-tile'
    if (matched.has(key)) c += ' gone'
    else if (picked && picked.side === side && picked.key === key) c += ' picked'
    if (miss && (miss.a === key || miss.b === key)) c += ' miss'
    return c
  }

  const pct = ((ex.time || 30) === 0) ? 0 : (timeLeft / (ex.time || 30)) * 100

  return (
    <div>
      <div className="q-instruction">Cocokkan sebelum waktu habis!</div>
      <h2 className="q-title">{ex.q}</h2>

      <div className="timer-bar">
        <i className={timeLeft <= 5 ? 'danger' : ''} style={{ width: pct + '%' }} />
      </div>
      <p className="muted center mb-16" style={{ fontSize: 13 }}>⏱️ {timeLeft} detik</p>

      <div className="match-grid">
        <div className="match-col">
          {left.map((it) => (
            <button key={'l' + it.key} className={tileCls('L', it.key)} onClick={() => pick('L', it.key)}>{it.text}</button>
          ))}
        </div>
        <div className="match-col">
          {right.map((it) => (
            <button key={'r' + it.key} className={tileCls('R', it.key)} onClick={() => pick('R', it.key)}>{it.text}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
