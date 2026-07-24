import { sfx } from '../../state/sound.js'

/* Pilihan ganda — mode teks ('mc') dan gambar/emoji ('image').
   Controlled: value = index terpilih, onChange(index). */
export default function ChoiceExercise({ ex, value, onChange, locked, result }) {
  const isImage = ex.type === 'image'

  const cls = (i) => {
    let c = isImage ? 'opt opt--image' : 'opt'
    if (locked) {
      if (i === ex.answer) c += ' correct'
      else if (i === value) c += ' wrong'
      else c += ' dim'
    } else if (i === value) {
      c += ' selected'
    }
    return c
  }

  return (
    <div>
      <div className="q-instruction">{isImage ? 'Pilih gambar yang tepat' : 'Pilih jawaban yang benar'}</div>
      <h2 className="q-title">{ex.q}</h2>
      <div className={isImage ? 'opt-grid' : 'opt-list'}>
        {ex.options.map((o, i) => (
          <button
            key={i}
            className={cls(i)}
            disabled={locked}
            onClick={() => { sfx.select(); onChange(i) }}
          >
            {isImage ? (
              <>
                <span className="pic">{o.e}</span>
                <span className="label">{o.t}</span>
              </>
            ) : (
              <>
                <span className="opt-key">{i + 1}</span>
                <span>{o}</span>
              </>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
