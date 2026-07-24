import { useEffect, useRef, useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { COURSES } from '../data/courses.js'

function Stat({ value, className, children }) {
  const prev = useRef(value)
  const [pulse, setPulse] = useState(false)
  useEffect(() => {
    if (prev.current !== value) {
      setPulse(true)
      const t = setTimeout(() => setPulse(false), 500)
      prev.current = value
      return () => clearTimeout(t)
    }
  }, [value])
  return <div className={`stat ${className} ${pulse ? 'pulse' : ''}`}>{children}</div>
}

export default function TopBar({ onFlag }) {
  const { state } = useGame()
  const course = COURSES[state.profile.lang]
  return (
    <div className="topbar">
      <button className="stat" style={{ fontSize: 26 }} onClick={onFlag} aria-label="Ganti bahasa">
        {course.flag}
      </button>
      <div className="grow" />
      <Stat value={state.streak} className="stat--streak">
        <span className="emoji">🔥</span>{state.streak}
      </Stat>
      <Stat value={state.gems} className="stat--gems">
        <span className="emoji">💎</span>{state.gems}
      </Stat>
      <Stat value={state.hearts} className="stat--hearts">
        <span className="emoji">❤️</span>{state.hearts}
      </Stat>
    </div>
  )
}
