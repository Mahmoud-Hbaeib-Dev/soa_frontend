import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import styles from './Home.module.css'

export default function Home() {
  const [avis, setAvis] = useState([])
  const AVIS_TYPES = [
    { value: 'restaurant', label: 'Restaurant (général)' },
    { value: 'service', label: 'Service' },
    { value: 'menu', label: 'Menu / Plats' },
  ]
  const [avisForm, setAvisForm] = useState({ type_avi: 'restaurant', avis: '', note: 5 })
  const [avisLoading, setAvisLoading] = useState(false)
  const [avisSent, setAvisSent] = useState(false)
  const [avisError, setAvisError] = useState(null)

  useEffect(() => {
    api.avis.list().then((list) => setAvis(Array.isArray(list) ? list : [])).catch(() => setAvis([]))
  }, [])

  async function handleAvisSubmit(e) {
    e.preventDefault()
    setAvisError(null)
    setAvisLoading(true)
    try {
      await api.avis.add({
        type_avi: avisForm.type_avi,
        avis: avisForm.avis,
        note: Number(avisForm.note) || 5,
      })
      setAvisSent(true)
      setAvisForm({ type_avi: 'restaurant', avis: '', note: 5 })
      api.avis.list().then((list) => setAvis(Array.isArray(list) ? list : []))
    } catch (err) {
      setAvisError(err.message || 'Envoi impossible')
    } finally {
      setAvisLoading(false)
    }
  }

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <h1 className={styles.title}>Maybadal Il Mood Ken Il Food</h1>
        <p className={styles.subtitle}>
          Découvrez notre carte et commandez en ligne. Du bon, du frais, du simple.
        </p>
        <div className={styles.cta}>
          <Link to="/menu" className={styles.primary}>
            Voir le menu
          </Link>
          <Link to="/contact" className={styles.secondary}>
            Nous contacter
          </Link>
        </div>
      </section>
      <section className={styles.features}>
        <div className={styles.card}>
          <span className={styles.icon}>🍽️</span>
          <h3>Menu varié</h3>
          <p>Plats, catégories et suppléments pour tous les goûts.</p>
        </div>
        <div className={styles.card}>
          <span className={styles.icon}>🛒</span>
          <h3>Commande en ligne</h3>
          <p>Panier et paiement simplifiés.</p>
        </div>
        <div className={styles.card}>
          <span className={styles.icon}>📬</span>
          <h3>Contact</h3>
          <p>Une question ? Envoyez-nous un message.</p>
        </div>
      </section>
      <section className={styles.avis}>
        <h2 className={styles.avisTitle}>Avis clients</h2>
        {avis.length > 0 && (
          <ul className={styles.avisList}>
            {avis.filter((a) => !a.archive).slice(0, 10).map((a) => (
              <li key={a._id || a.id}>
                {a.type_avi && (
                  <span className={styles.avisType}>
                    {AVIS_TYPES.find((t) => t.value === a.type_avi)?.label ?? a.type_avi}
                  </span>
                )}
                {a.avis && <p className={styles.avisText}>{a.avis}</p>}
                {a.note != null && <span className={styles.avisNote}>{a.note}/10</span>}
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={handleAvisSubmit} className={styles.avisForm}>
          <h3>Laisser un avis</h3>
          {avisError && <p className={styles.avisError}>{avisError}</p>}
          {avisSent && <p className={styles.avisSuccess}>Merci pour votre avis !</p>}
          <label>
            À propos de (obligatoire)
            <select value={avisForm.type_avi} onChange={(e) => setAvisForm((f) => ({ ...f, type_avi: e.target.value }))} required>
              {AVIS_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </label>
          <label>
            Votre avis
            <textarea value={avisForm.avis} onChange={(e) => setAvisForm((f) => ({ ...f, avis: e.target.value }))} rows={3} required />
          </label>
          <label>
            Note (1–10)
            <select value={avisForm.note} onChange={(e) => setAvisForm((f) => ({ ...f, note: Number(e.target.value) }))} required>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={avisLoading}>{avisLoading ? 'Envoi…' : 'Envoyer'}</button>
        </form>
      </section>
    </div>
  )
}
