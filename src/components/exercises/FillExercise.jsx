import { useRef, useEffect } from 'react'

/* Isi kata yang hilang, dengan hint huruf pertama. value = string. */
export default function FillExercise({ ex, value, onChange, locked, result }) {
  const inputRef = useRef(null)
  const parts = ex.sentence.split('___')

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300)
    return () => clearTimeout(t)
  }, [ex.id])

  return (
    <div>
      <div className="q-instruction">Isi kata yang hilang</div>
      <h2 className="q-title">{ex.q}</h2>

      <div className="blank-sentence">
        {parts[0]}
        <span className="blank">{value ? value : '_____'}</span>
        {parts[1]}
      </div>

      <input
        ref={inputRef}
        className="blank-input"
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        value={value || ''}
        disabled={locked}
        placeholder="Ketik jawaban…"
        onChange={(e) => onChange(e.target.value)}
        style={locked ? { borderColor: result === 'correct' ? 'var(--green)' : 'var(--red)', background: result === 'correct' ? 'var(--green-bg)' : 'var(--red-soft)' } : undefined}
      />

      <p className="blank-hint">
        💡 Terjemahan: {ex.translation}
        {ex.hint && <> · Huruf pertama: <b>{ex.answer[0].toUpperCase()}</b></>}
      </p>

      {locked && result === 'wrong' && (
        <p className="mt-8" style={{ color: 'var(--green-dark)' }}>Jawaban benar: <b>{ex.answer}</b></p>
      )}
    </div>
  )
}
