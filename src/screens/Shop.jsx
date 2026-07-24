import { useGame } from '../state/GameContext.jsx'
import { SHOP_ITEMS } from '../data/meta.js'
import { sfx } from '../state/sound.js'

export default function Shop({ onBack }) {
  const { state, dispatch } = useGame()

  const owned = (item) => {
    if (item.id === 'streak_freeze') return state.streakFreezes
    if (item.type === 'cosmetic') return state.inventory[item.id] ? 1 : 0
    return 0
  }

  const buy = (item) => {
    if (state.gems < item.price) return
    if (item.id === 'streak_freeze' && state.streakFreezes >= item.max) return
    sfx.gem()
    dispatch({ type: 'BUY_ITEM', item })
  }

  return (
    <div className="lesson">
      <div className="lesson-head" style={{ paddingBottom: 12 }}>
        <button className="close-x" onClick={onBack}>✕</button>
        <h2 style={{ flex: 1, fontSize: 22 }}>Toko</h2>
        <span className="stat stat--gems">💎 {state.gems}</span>
      </div>
      <div className="lesson-body">
        <p className="muted mb-16" style={{ fontSize: 13 }}>Gunakan gems yang kamu kumpulkan untuk membeli item spesial!</p>
        {SHOP_ITEMS.map((item) => {
          const own = owned(item)
          const isCosmeticOwned = item.type === 'cosmetic' && own > 0
          const freezeMax = item.id === 'streak_freeze' && state.streakFreezes >= item.max
          const cannot = state.gems < item.price || isCosmeticOwned || freezeMax
          return (
            <div key={item.id} className="shop-item">
              <div className="shop-ic">{item.icon}</div>
              <div className="shop-info">
                <h4>{item.name} {item.id === 'streak_freeze' && own > 0 && <span className="muted">×{own}</span>}</h4>
                <p>{item.desc}</p>
              </div>
              {isCosmeticOwned ? (
                <button className="buy-btn owned" onClick={() => { sfx.select(); dispatch({ type: 'EQUIP', itemId: item.id }) }}>
                  {state.equipped === item.id ? '✓ Dipakai' : 'Pakai'}
                </button>
              ) : (
                <button className="buy-btn" disabled={cannot} onClick={() => buy(item)}>
                  💎 {item.price}
                </button>
              )}
            </div>
          )
        })}
        {state.xpBoostNext && (
          <div className="card center" style={{ background: 'var(--yellow-soft)', borderColor: 'var(--yellow)', marginTop: 8 }}>
            ⚡ XP Boost aktif untuk lesson berikutnya!
          </div>
        )}
      </div>
    </div>
  )
}
