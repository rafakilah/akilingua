import { useEffect, useRef, useState } from 'react'
import { speak } from '../../state/tts.js'
import { sfx } from '../../state/sound.js'

/* Simulasi speaking practice. Tanpa recognition asli — mic animasi + TTS contoh.
   Tipe "auto": onComplete({correct:true}). */
export default function SpeakExercise({ ex, onComplete, ttsLang }) {
  const [recording, setRecording] = useState(false)
  const [done, setDone] = useState(false)
  const finished = useRef(false)
  const timer = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => speak(ex.phrase, ttsLang, { rate: 0.9 }), 400)
    return () => { clearTimeout(t); clearTimeout(timer.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex.id])

  const finish = (correct) => {
    if (finished.current) return
    finished.current = true
    setDone(true)
    onComplete({ correct, words: [] })
  }

  const toggleRec = () => {
    if (done) return
    if (!recording) {
      setRecording(true)
      sfx.select()
      timer.current = setTimeout(() => {
        setRecording(false)
        sfx.correct()
        finish(true)
      }, 1900)
    } else {
      clearTimeout(timer.current)
      setRecording(false)
      finish(true)
    }
  }

  return (
    <div>
      <div className="q-instruction">Ucapkan kalimat ini</div>
      <h2 className="q-title">Ngomong sekarang! 🎤</h2>

      <div className="speak-card">
        <button className="replay-btn" onClick={() => speak(ex.phrase, ttsLang, { rate: 0.85 })}>🔊 Dengar contoh</button>
        <div className="speak-phrase">{ex.phrase}</div>
        <div className="speak-phonetic">{ex.phonetic}</div>
        <p className="muted" style={{ fontSize: 13 }}>“{ex.translation}”</p>

        {recording ? (
          <div className="wave">
            {[10, 24, 40, 20, 34, 16, 28].map((h, i) => (
              <i key={i} style={{ animationDelay: i * 0.08 + 's' }} />
            ))}
          </div>
        ) : (
          <div style={{ height: 44 }} />
        )}

        <button className={`mic-btn ${recording ? 'recording' : ''}`} onClick={toggleRec} disabled={done} aria-label="Rekam">
          {done ? '✓' : '🎙️'}
        </button>
        <p className="muted" style={{ fontSize: 13 }}>
          {done ? 'Bagus! 👏' : recording ? 'Mendengarkan…' : 'Ketuk mic lalu ucapkan'}
        </p>

        {!done && (
          <button className="btn btn--ghost btn--sm" style={{ width: 'auto', padding: '8px 16px' }} onClick={() => finish(true)}>
            Tidak bisa bicara sekarang
          </button>
        )}
      </div>
    </div>
  )
}
