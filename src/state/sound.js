/* ============================================================
   Sound cue sederhana via Web Audio API (tanpa file audio).
   Nada pendek untuk feedback: benar, salah, selesai, level up, tap.
   ============================================================ */

let ctx = null
let muted = false

function ac() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)() } catch { return null }
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setMuted(v) { muted = v }
export function isMuted() { return muted }

function tone(freq, start, dur, type = 'sine', gain = 0.15) {
  const a = ac()
  if (!a) return
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, a.currentTime + start)
  g.gain.setValueAtTime(0.0001, a.currentTime + start)
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur)
  osc.connect(g); g.connect(a.destination)
  osc.start(a.currentTime + start)
  osc.stop(a.currentTime + start + dur + 0.02)
}

export const sfx = {
  tap() { if (!muted) tone(320, 0, 0.06, 'triangle', 0.08) },
  select() { if (!muted) tone(520, 0, 0.07, 'sine', 0.09) },
  correct() {
    if (muted) return
    tone(660, 0, 0.1, 'sine', 0.14)
    tone(880, 0.08, 0.14, 'sine', 0.14)
  },
  wrong() {
    if (muted) return
    tone(200, 0, 0.18, 'sawtooth', 0.12)
    tone(150, 0.1, 0.2, 'sawtooth', 0.1)
  },
  complete() {
    if (muted) return
    const notes = [523, 659, 784, 1046]
    notes.forEach((n, i) => tone(n, i * 0.1, 0.18, 'sine', 0.16))
  },
  levelup() {
    if (muted) return
    const notes = [523, 659, 784, 1046, 1318]
    notes.forEach((n, i) => tone(n, i * 0.09, 0.2, 'triangle', 0.16))
  },
  gem() { if (!muted) { tone(880, 0, 0.08, 'sine', 0.1); tone(1174, 0.06, 0.1, 'sine', 0.1) } },
  heartbreak() { if (!muted) { tone(300, 0, 0.12, 'square', 0.1); tone(180, 0.1, 0.25, 'square', 0.1) } },
}
