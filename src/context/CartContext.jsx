import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  const addItem = useCallback((plat, quantite = 1, supplements = []) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.id_plat === plat.id && JSON.stringify((i.supplements || []).map((s) => s.id_supplement).sort()) === JSON.stringify(supplements.map((s) => s.id).sort())
      )
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantite: i.quantite + quantite } : i
        )
      }
      const prixUnitaire = plat.prixPromo ?? plat.prix ?? 0
      const supplementTotal = supplements.reduce((sum, s) => sum + (s.prix || 0), 0)
      const prixPlatSupplement = (prixUnitaire + supplementTotal) * quantite
      return [
        ...prev,
        {
          id_plat: plat.id,
          nom: plat.nom,
          quantite,
          prix_unitaire: prixUnitaire + supplementTotal,
          prix_total: prixPlatSupplement,
          prix_plat_supplement: supplementTotal * quantite,
          prix_totale_supplement: supplementTotal * quantite,
          supplements: supplements.map((s) => ({ id_supplement: s.id, nom: s.nom, prix: s.prix })),
        },
      ]
    })
  }, [])

  const removeItem = useCallback((index) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const updateQuantite = useCallback((index, delta) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item
        const q = Math.max(1, item.quantite + delta)
        const pt = item.prix_unitaire * q
        return { ...item, quantite: q, prix_total: pt }
      })
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const total = items.reduce((sum, i) => sum + (i.prix_total || 0), 0)
  const count = items.reduce((sum, i) => sum + (i.quantite || 0), 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantite,
        clearCart,
        total,
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
