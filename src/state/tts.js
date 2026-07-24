/* Text-to-speech via Web Speech API — dipakai untuk exercise listening & speaking.
   Aman jika browser tidak mendukung (fungsi jadi no-op). */

let voices = []
function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  voices = window.speechSynthesis.getVoices()
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = loadVoices
}

export function ttsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speak(text, lang = 'en-US', { rate = 0.9, onend } = {}) {
  if (!ttsSupported()) { onend && onend(); return }
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang
    u.rate = rate
    const prefix = lang.split('-')[0]
    const match = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang?.startsWith(prefix))
    if (match) u.voice = match
    if (onend) u.onend = onend
    window.speechSynthesis.speak(u)
  } catch { onend && onend() }
}
