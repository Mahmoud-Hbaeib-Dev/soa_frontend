import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { api } from '../api/client'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import styles from './Cart.module.css'

export default function Cart() {
  const { items, removeItem, updateQuantite, total, clearCart } = useCart()
  const { client, isLoggedIn } = useAuth()
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  async function handleOrder(e) {
    e.preventDefault()
    if (!isLoggedIn) {
      setError('Connectez-vous pour passer commande.')
      return
    }
    if (items.length === 0) {
      setError('Le panier est vide.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const lignes = items.map((i) => ({
        id_plat: i.id_plat,
        quantite: i.quantite,
        prix_unitaire: i.prix_unitaire,
        prix_total: i.prix_total,
        prix_totale_supplement: i.prix_totale_supplement ?? 0,
        prix_plat_supplement: i.prix_plat_supplement ?? 0,
        supplements: (i.supplements || []).map((s) => ({
          id_supplement: s.id_supplement,
        })),
      }))
      await api.commandes.create({
        id_client: client.id,
        prix: total,
        note: note || undefined,
        etat: 0,
        lignes,
      })
      setSuccess(true)
      clearCart()
      setTimeout(() => navigate('/'), 2000)
    } catch (err) {
      setError(err.message || 'Erreur lors de la commande')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0 && !success) {
    return (
      <div className={styles.empty}>
        <h2>Panier vide</h2>
        <p>Ajoutez des plats depuis le <Link to="/menu">menu</Link>.</p>
      </div>
    )
  }

  if (success) {
    return (
      <div className={styles.success}>
        <h2>Commande enregistrée</h2>
        <p>Merci ! Vous serez redirigé vers l'accueil.</p>
      </div>
    )
  }

  return (
    <div className={styles.cart}>
      <h1>Panier</h1>
      <ul className={styles.list}>
        {items.map((item, index) => (
          <li key={index} className={styles.row}>
            <div className={styles.info}>
              <strong>{item.nom}</strong>
              {item.supplements?.length > 0 && (
                <span className={styles.supps}>
                  + {item.supplements.map((s) => s.nom).join(', ')}
                </span>
              )}
              <span className={styles.unit}>{item.prix_unitaire?.toFixed(2)} € / unité</span>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                onClick={() => updateQuantite(index, -1)}
                aria-label="Diminuer"
              >
                −
              </button>
              <span>{item.quantite}</span>
              <button
                type="button"
                onClick={() => updateQuantite(index, 1)}
                aria-label="Augmenter"
              >
                +
              </button>
              <span className={styles.lineTotal}>{item.prix_total?.toFixed(2)} €</span>
              <button
                type="button"
                onClick={() => removeItem(index)}
                className={styles.remove}
                aria-label="Retirer"
              >
                Retirer
              </button>
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={handleOrder} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>
          Note pour la commande (optionnel)
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Instructions, allergies…"
          />
        </label>
        <div className={styles.total}>
          Total : <strong>{total.toFixed(2)} €</strong>
        </div>
        {!isLoggedIn && (
          <p className={styles.loginHint}>
            <Link to="/login">Connectez-vous</Link> pour passer commande.
          </p>
        )}
        <button type="submit" disabled={loading || !isLoggedIn}>
          {loading ? 'Envoi…' : 'Passer la commande'}
        </button>
      </form>
    </div>
  )
}
