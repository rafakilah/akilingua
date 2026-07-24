import { useState, useRef, useEffect } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { evaluate } from '../state/checkAnswer.js'
import { sfx } from '../state/sound.js'
import { MOTIVATION } from '../data/meta.js'
import Mascot from './Mascot.jsx'
import Confetti from './Confetti.jsx'
import LessonComplete from './LessonComplete.jsx'
import LevelUpModal from './LevelUpModal.jsx'
import ChoiceExercise from './exercises/ChoiceExercise.jsx'
import ListenExercise from './exercises/ListenExercise.jsx'
import BuildExercise from './exercises/BuildExercise.jsx'
import FillExercise from './exercises/FillExercise.jsx'
import MatchExercise from './exercises/MatchExercise.jsx'
import SpeakExercise from './exercises/SpeakExercise.jsx'

const CHECKABLE = new Set(['mc', 'image', 'listen', 'fill', 'build'])

export default function Lesson({ node, courseId, isBoss, ttsLang, vocabMap, onExit }) {
  const { state, dispatch, addToast } = useGame()
  const exercises = node.exercises
  const total = exercises.length

  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [locked, setLocked] = useState(false)
  const [result, setResult] = useState(null)
  const [phase, setPhase] = useState('play') // play | fail | done
  const [heartbreak, setHeartbreak] = useState(false)
  const [correctN, setCorrectN] = useState(0)
  const [wrongN, setWrongN] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [levelUp, setLevelUp] = useState(null)

  const heartsUsed = useRef(0)
  const words = useRef([])
  const lastEval = useRef(null)
  const committed = useRef(false)
  const levelBefore = useRef(state.level)

  const ex = exercises[idx]

  // Deteksi naik level setelah reward diberikan
  useEffect(() => {
    if (phase === 'done' && state.level > levelBefore.current && levelUp === null) {
      setTimeout(() => setLevelUp(state.level), 700)
    }
  }, [phase, state.level, levelUp])

  const ready = (() => {
    if (!CHECKABLE.has(ex.type)) return false
    if (ex.type === 'fill') return (answer || '').trim().length > 0
    if (ex.type === 'build') return Array.isArray(answer) && answer.length > 0
    return answer !== null && answer !== undefined
  })()

  const registerCorrect = () => {
    setCorrectN((n) => n + 1)
    setCombo((c) => { const nc = c + 1; setMaxCombo((m) => Math.max(m, nc)); return nc })
    if (Math.random() < 0.34) addToast(MOTIVATION[Math.floor(Math.random() * MOTIVATION.length)], 'good')
  }

  const registerWrong = () => {
    setWrongN((n) => n + 1)
    setCombo(0)
    const lose = isBoss ? 2 : 1
    heartsUsed.current += lose
    setHeartbreak(true)
    setTimeout(() => setHeartbreak(false), 900)
    sfx.heartbreak()
    for (let i = 0; i < lose; i++) dispatch({ type: 'LOSE_HEART' })
  }

  // Cek jawaban (tipe checkable)
  const doCheck = () => {
    const res = evaluate(ex, answer, vocabMap)
    lastEval.current = res
    setLocked(true)
    setResult(res.correct ? 'correct' : 'wrong')
    if (res.correct) { sfx.correct(); registerCorrect() }
    else registerWrong()
  }

  // Selesai otomatis (match / speak)
  const onAuto = ({ correct, words: w }) => {
    if (locked) return
    if (w && w.length) words.current.push(...w)
    lastEval.current = { correct, words: [] }
    setLocked(true)
    setResult(correct ? 'correct' : 'wrong')
    if (correct) { sfx.correct(); registerCorrect() }
    else registerWrong()
  }

  const advance = () => {
    if (idx + 1 >= total) finishLesson()
    else {
      setIdx((i) => i + 1)
      setAnswer(null); setLocked(false); setResult(null); lastEval.current = null
    }
  }

  const onContinue = () => {
    if (CHECKABLE.has(ex.type) && lastEval.current?.words?.length) {
      words.current.push(...lastEval.current.words)
    }
    if (state.hearts <= 0) { setPhase('fail'); return }
    advance()
  }

  const finishLesson = () => {
    if (committed.current) return
    committed.current = true
    const perfect = wrongN === 0
    dispatch({ type: 'RECORD_WORDS', events: words.current })
    dispatch({
      type: 'LESSON_COMPLETE',
      payload: { courseId, nodeId: node.id, isBoss, baseXp: node.xp, perfect, correctCount: correctN, heartsUsed: heartsUsed.current },
    })
    sfx.complete()
    setPhase('done')
  }

  const refill = () => {
    dispatch({ type: 'ADD_GEMS', amount: -350 })
    dispatch({ type: 'REFILL_HEARTS' })
    sfx.gem()
    setPhase('play')
    advance()
  }

  // ---------- RENDER: layar hasil ----------
  if (phase === 'done') {
    const reward = state._lastReward || { xpEarned: node.xp, gemsEarned: isBoss ? 30 : 10 }
    const answered = correctN + wrongN
    const accuracy = answered > 0 ? Math.round((correctN / answered) * 100) : 100
    return (
      <>
        <Confetti count={110} />
        <LessonComplete
          reward={reward}
          perfect={wrongN === 0}
          isBoss={isBoss}
          accuracy={accuracy}
          combo={maxCombo}
          onContinue={onExit}
        />
        {levelUp !== null && <LevelUpModal level={levelUp} onClose={() => { setLevelUp(null) }} />}
      </>
    )
  }

  // ---------- RENDER: kehabisan nyawa ----------
  if (phase === 'fail') {
    return (
      <div className="lesson">
        <div className="lesson-body center-col" style={{ justifyContent: 'center', gap: 12 }}>
          <Mascot mood="sad" size={130} />
          <h1 style={{ fontSize: 28, color: 'var(--red)' }}>Kehabisan Nyawa!</h1>
          <p className="muted">Nyawa akan pulih perlahan, atau pulihkan sekarang dengan gems.</p>
          <div className="reward-row">
            {[...Array(state.maxHearts)].map((_, i) => <span key={i} style={{ fontSize: 26, filter: 'grayscale(1)', opacity: 0.4 }}>❤️</span>)}
          </div>
        </div>
        <div className="lesson-foot" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn" disabled={state.gems < 350} onClick={refill}>
            Pulihkan Nyawa · 350 💎
          </button>
          <button className="btn btn--ghost" onClick={onExit}>Keluar</button>
        </div>
      </div>
    )
  }

  // ---------- RENDER: bermain ----------
  const progressPct = (idx / total) * 100
  const bossHp = Math.max(0, 100 - (correctN / total) * 100)

  return (
    <div className="lesson">
      {heartbreak && <div className="heartbreak" style={{ top: 60, right: 24 }}>💔</div>}

      <div className="lesson-head">
        <button className="close-x" onClick={onExit} aria-label="Keluar">✕</button>
        <div className="lesson-progress"><i style={{ width: progressPct + '%' }} /></div>
        <div className="lesson-hearts">❤️ {state.hearts}</div>
      </div>

      <div className={`lesson-body ${result === 'wrong' && locked ? 'shake' : ''}`}>
        {isBoss && (
          <div className="card" style={{ background: 'var(--purple)', border: 'none', color: '#fff', marginBottom: 16, padding: 14 }}>
            <div className="row-between">
              <span style={{ fontSize: 40 }} className={result === 'correct' && locked ? 'shake' : ''}>{node.mob || '👹'}</span>
              <div style={{ flex: 1, marginLeft: 12 }}>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 4 }}>{node.title}</div>
                <div style={{ height: 12, background: 'rgba(0,0,0,0.25)', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ width: bossHp + '%', height: '100%', background: 'var(--red)', borderRadius: 8, transition: 'width 0.5s' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {ex.type === 'mc' || ex.type === 'image'
          ? <ChoiceExercise ex={ex} value={answer} onChange={setAnswer} locked={locked} result={result} />
          : ex.type === 'listen'
            ? <ListenExercise ex={ex} value={answer} onChange={setAnswer} locked={locked} result={result} ttsLang={ttsLang} />
            : ex.type === 'build'
              ? <BuildExercise key={ex.id} ex={ex} onChange={setAnswer} locked={locked} result={result} />
              : ex.type === 'fill'
                ? <FillExercise ex={ex} value={answer} onChange={setAnswer} locked={locked} result={result} />
                : ex.type === 'match'
                  ? <MatchExercise key={ex.id} ex={ex} onComplete={onAuto} ttsLang={ttsLang} />
                  : ex.type === 'speak'
                    ? <SpeakExercise key={ex.id} ex={ex} onComplete={onAuto} ttsLang={ttsLang} />
                    : null}
      </div>

      {/* Footer: cek / feedback / lanjut */}
      {locked ? (
        <div className={`lesson-foot ${result === 'correct' ? 'lesson-foot--correct' : 'lesson-foot--wrong'}`}>
          <div className="feedback-row">
            <Mascot mood={result === 'correct' ? 'happy' : 'sad'} size={52} />
            <div className={`feedback-text feedback-text--${result === 'correct' ? 'correct' : 'wrong'}`}>
              <h4>{result === 'correct' ? 'Benar! 🎉' : 'Belum tepat'}</h4>
              {result === 'wrong' && lastEval.current?.correctText && (
                <p>Jawaban: {lastEval.current.correctText}</p>
              )}
              {result === 'correct' && combo >= 3 && <p>🔥 Combo {combo}!</p>}
            </div>
          </div>
          <button className={`btn ${result === 'correct' ? '' : 'btn--red'}`} onClick={onContinue}>Lanjutkan</button>
        </div>
      ) : (
        <div className="lesson-foot">
          {CHECKABLE.has(ex.type) ? (
            <button className="btn" disabled={!ready} onClick={doCheck}>Periksa</button>
          ) : (
            <div className="center muted" style={{ padding: '6px 0', fontSize: 13 }}>
              {ex.type === 'match' ? 'Ketuk pasangan yang cocok…' : 'Ucapkan kalimatnya untuk lanjut…'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
