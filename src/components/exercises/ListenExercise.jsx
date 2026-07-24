import { useEffect, useState, useRef } from 'react'
import { speak, ttsSupported } from '../../state/tts.js'
import { sfx } from '../../state/sound.js'

/* Listening — putar audio (TTS) lalu pilih kata yang didengar.
   value = index terpilih. */
export default function ListenExercise({ ex, value, onChange, locked, result, ttsLang }) {
  const [playing, setPlaying] = useState(false)
  const [slow, setSlow] = useState(false)
  const played = useRef(false)

  const play = (rate = 0.9) => {
    setPlaying(true)
    speak(ex.say, ttsLang, { rate, onend: () => setPlaying(false) })
    // fallback jika onend tak terpanggil
    setTimeout(() => setPlaying(false), 1800)
  }

  useEffect(() => {
    if (!played.current) {
      played.current = true
      const t = setTimeout(() => play(0.9), 350)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cls = (i) => {
    let c = 'opt'
    if (locked) {
      if (i === ex.answer) c += ' correct'
      else if (i === value) c += ' wrong'
      else c += ' dim'
    } else if (i === value) c += ' selected'
    return c
  }

  return (
    <div>
      <div className="q-instruction">Ketuk yang kamu dengar</div>
      <h2 className="q-title">{ex.q}</h2>

      <div className="listen-card">
        <button className={`speaker-btn ${playing ? 'playing' : ''}`} onClick={() => play(0.9)} aria-label="Putar suara">
          🔊
        </button>
        <button className="replay-btn" onClick={() => { setSlow(true); play(0.55) }}>
          🐢 Putar pelan
        </button>
        {!ttsSupported() && <p className="muted" style={{ fontSize: 12 }}>Jawaban: <b>{ex.say}</b> (browser tanpa suara)</p>}
      </div>

      <div className="opt-list mt-16">
        {ex.options.map((o, i) => (
          <button key={i} className={cls(i)} disabled={locked} onClick={() => { sfx.select(); onChange(i) }}>
            <span className="opt-key">{i + 1}</span>
            <span>{o}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
