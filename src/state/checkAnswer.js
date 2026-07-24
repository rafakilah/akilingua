export function normalize(s) {
  return (s || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "'")
    .replace(/[.,!?;:]/g, '')
    .replace(/\s+/g, ' ')
}

// Evaluasi jawaban untuk tipe "checkable". Mengembalikan { correct, correctText, words }
export function evaluate(ex, ans, vocab = {}) {
  switch (ex.type) {
    case 'mc': {
      const correct = ans === ex.answer
      return { correct, correctText: ex.options[ex.answer], words: [] }
    }
    case 'image': {
      const opt = ex.options[ex.answer]
      const correct = ans === ex.answer
      return { correct, correctText: opt.t, words: [{ word: opt.t, t: vocab[opt.t] || '', correct }] }
    }
    case 'listen': {
      const correct = ans === ex.answer
      return { correct, correctText: ex.options[ex.answer], words: [{ word: ex.say, t: vocab[ex.say] || '', correct }] }
    }
    case 'fill': {
      const correct = normalize(ans) === normalize(ex.answer)
      return { correct, correctText: ex.answer, words: [{ word: ex.answer, t: vocab[ex.answer] || '', correct }] }
    }
    case 'build': {
      const built = normalize((ans || []).join(' '))
      const target = normalize(ex.translation)
      const alt = normalize((ex.tokens || []).join(' '))
      const correct = built === target || built === alt
      return { correct, correctText: ex.tokens.join(' '), words: [] }
    }
    default:
      return { correct: false, correctText: '', words: [] }
  }
}
