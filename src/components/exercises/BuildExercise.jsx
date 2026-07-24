import { useMemo, useRef, useState } from 'react'
import { sfx } from '../../state/sound.js'

/* Susun kalimat — potongan kata bisa DITAP atau DI-DRAG.
   Komponen mengelola urutan token (id) secara internal, lalu melaporkan
   ARRAY KATA ke atas lewat onChange agar bisa dievaluasi.
   Di-mount ulang tiap exercise berganti (key={ex.id} di Lesson). */
export default function BuildExercise({ ex, onChange, locked, result }) {
  // Bank teracak sekali; id = indeks di bank asli (unik walau kata sama)
  const bank = useMemo(() => {
    const arr = ex.bank.map((text, id) => ({ id, text }))
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex.id])
  const byId = useMemo(() => Object.fromEntries(bank.map((t) => [t.id, t.text])), [bank])

  const [order, setOrder] = useState([]) // array id token
  const dragRef = useRef(null)
  const [over, setOver] = useState(null)

  const update = (arr) => { setOrder(arr); onChange(arr.map((id) => byId[id])) }
  const add = (id) => { if (locked) return; sfx.tap(); update([...order, id]) }
  const removeAt = (p) => { if (locked) return; sfx.tap(); update(order.filter((_, i) => i !== p)) }

  // ---- Drag & drop (HTML5) ----
  const onDragStart = (e, id, from, index) => {
    if (locked) return
    dragRef.current = { id, from, index }
    e.dataTransfer.effectAllowed = 'move'
    try { e.dataTransfer.setData('text/plain', String(id)) } catch { /* noop */ }
  }
  const dropAt = (targetIndex) => {
    const d = dragRef.current
    if (!d) return
    let arr = [...order]
    if (d.from === 'bank') {
      if (arr.includes(d.id)) { dragRef.current = null; setOver(null); return }
      arr.splice(targetIndex, 0, d.id)
    } else {
      arr.splice(d.index, 1)
      const adj = d.index < targetIndex ? targetIndex - 1 : targetIndex
      arr.splice(adj, 0, d.id)
    }
    dragRef.current = null
    setOver(null)
    sfx.tap()
    update(arr)
  }
  const dropToBank = () => {
    const d = dragRef.current
    if (!d || d.from !== 'answer') { setOver(null); return }
    update(order.filter((_, i) => i !== d.index))
    dragRef.current = null
    setOver(null)
  }

  return (
    <div>
      <div className="q-instruction">Susun kalimat — tap atau seret kata</div>
      <h2 className="q-title">{ex.q}</h2>

      {/* Area jawaban */}
      <div
        className="build-answer"
        onDragOver={(e) => { if (!locked) { e.preventDefault(); setOver(order.length) } }}
        onDrop={(e) => { e.preventDefault(); dropAt(order.length) }}
      >
        {order.length === 0 && <span className="muted" style={{ alignSelf: 'center', margin: '0 auto' }}>Ketuk kata di bawah…</span>}
        {order.map((id, p) => (
          <button
            key={p}
            className={`token ${over === p ? 'drop-target' : ''} ${locked && result === 'correct' ? 'correct' : ''}`}
            style={locked && result === 'wrong' ? { borderColor: 'var(--red)', background: 'var(--red-soft)', color: 'var(--red-dark)' } : undefined}
            draggable={!locked}
            onDragStart={(e) => onDragStart(e, id, 'answer', p)}
            onDragOver={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); setOver(p) } }}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); dropAt(p) }}
            onClick={() => removeAt(p)}
          >
            {byId[id]}
          </button>
        ))}
      </div>

      {/* Bank kata */}
      <div
        className="build-bank"
        onDragOver={(e) => { if (!locked) e.preventDefault() }}
        onDrop={(e) => { e.preventDefault(); dropToBank() }}
      >
        {bank.map((t) => {
          const used = order.includes(t.id)
          return (
            <button
              key={t.id}
              className={`token ${used ? 'ghost' : ''}`}
              draggable={!locked && !used}
              onDragStart={(e) => onDragStart(e, t.id, 'bank')}
              onClick={() => !used && add(t.id)}
              disabled={locked}
            >
              {t.text}
            </button>
          )
        })}
      </div>

      {locked && result === 'wrong' && (
        <p className="mt-16" style={{ color: 'var(--green-dark)' }}>Jawaban benar: <b>{ex.tokens.join(' ')}</b></p>
      )}
    </div>
  )
}
