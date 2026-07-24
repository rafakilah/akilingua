import { createContext, useContext, useReducer, useEffect, useRef, useState, useCallback } from 'react'
import { gameReducer } from './gameReducer.js'
import { makeInitialState } from './initialState.js'

const STORAGE_KEY = 'linguaquest_v1'

const GameContext = createContext(null)

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const loaded = JSON.parse(raw)
    const fresh = makeInitialState()
    // Merge defensif supaya field baru tetap ada
    return {
      ...fresh,
      ...loaded,
      profile: { ...fresh.profile, ...loaded.profile },
      stats: { ...fresh.stats, ...loaded.stats, xpHistory: { ...loaded.stats?.xpHistory } },
      progress: {
        en: { completed: { ...(loaded.progress?.en?.completed) } },
        fr: { completed: { ...(loaded.progress?.fr?.completed) } },
      },
      today: loaded.today || fresh.today,
      league: { ...fresh.league, ...loaded.league },
      srs: loaded.srs || {},
      flash: [],
    }
  } catch {
    return null
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, null, () => loadState() || makeInitialState())
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  // Persist ke localStorage
  useEffect(() => {
    try {
      const { flash, _lastReward, ...persist } = state
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persist))
    } catch { /* storage penuh / diblok */ }
  }, [state])

  // TICK: regen nyawa + cek pergantian hari
  useEffect(() => {
    dispatch({ type: 'TICK' })
    const iv = setInterval(() => dispatch({ type: 'TICK' }), 30000)
    const onVis = () => { if (!document.hidden) dispatch({ type: 'TICK' }) }
    document.addEventListener('visibilitychange', onVis)
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  const addToast = useCallback((text, type = '', icon = '') => {
    const id = ++toastId.current
    setToasts((t) => [...t, { id, text, type, icon }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  // Flash dari reducer -> toast
  useEffect(() => {
    if (state.flash && state.flash.length) {
      state.flash.forEach((f) => addToast(f.text, f.type === 'ach' ? 'good' : f.type, f.icon))
      dispatch({ type: 'CLEAR_FLASH' })
    }
  }, [state.flash, addToast])

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    dispatch({ type: 'RESET_ALL', fresh: makeInitialState() })
  }, [])

  return (
    <GameContext.Provider value={{ state, dispatch, toasts, addToast, reset }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}
