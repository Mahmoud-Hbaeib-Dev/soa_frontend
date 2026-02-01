import { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useCart } from '../context/CartContext'
import styles from './Menu.module.css'

function EmptyMenu({ onLoadSamples }) {
  const [loading, setLoading] = useState(false)
  const [seedError, setSeedError] = useState(null)

  async function handleLoadSamples() {
    setSeedError(null)
    setLoading(true)
    try {
      await onLoadSamples()
    } catch (e) {
      setSeedError(e.message || 'Impossible de charger les exemples. Vérifiez que le backend (Gateway + Menu Service) tourne.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.menu}>
      <h1>Notre menu</h1>
      <div className={styles.emptyState}>
        <p><strong>Le menu est vide.</strong></p>
        <p>Soit le Menu Service n'est pas démarré, soit la base de données ne contient pas encore de catégories ni de plats.</p>
        <p>Si le backend est lancé, vous pouvez charger des exemples en un clic :</p>
        <button
          type="button"
          className={styles.seedBtn}
          onClick={handleLoadSamples}
          disabled={loading}
        >
          {loading ? 'Chargement…' : 'Charger des exemples'}
        </button>
        {seedError && <p className={styles.seedError}>{seedError}</p>}
        <p className={styles.emptyStateHint}>
          Sinon, vérifiez Eureka, API Gateway et Menu Service, puis la base <code>gestion_menu</code> sur MongoDB Atlas.
        </p>
      </div>
    </div>
  )
}

export default function Menu() {
  const [categories, setCategories] = useState([])
  const [plats, setPlats] = useState([])
  const [supplements, setSupplements] = useState([])
  const [selectedCat, setSelectedCat] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { addItem } = useCart()

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        setLoading(true)
        setError(null)
        const [cats, platsRes, supps] = await Promise.all([
          api.categories.getActive(),
          api.plats.getActive(),
          api.supplements.getActive(),
        ])
        if (!cancelled) {
          setCategories(Array.isArray(cats) ? cats : [])
          setPlats(Array.isArray(platsRes) ? platsRes : [])
          setSupplements(Array.isArray(supps) ? supps : [])
          if (!selectedCat && (Array.isArray(cats) ? cats : []).length) {
            setSelectedCat((Array.isArray(cats) ? cats : [])[0].id)
          }
        }
      } catch (e) {
        if (!cancelled) setError(e.message || 'Erreur chargement')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const platsFiltered = selectedCat
    ? plats.filter((p) => p.idCategorie === selectedCat)
    : plats

  if (loading) return <div className={styles.status}>Chargement du menu…</div>
  if (error) return <div className={styles.error}>Erreur : {error}. Vérifiez que le backend (gateway + Menu Service) tourne.</div>

  const isEmpty = categories.length === 0 && plats.length === 0
  if (isEmpty) {
    return (
      <EmptyMenu
        onLoadSamples={async () => {
          const cat1 = await api.categories.add({ nom: 'Entrées', image: '' })
          const cat2 = await api.categories.add({ nom: 'Plats principaux', image: '' })
          const cat3 = await api.categories.add({ nom: 'Desserts', image: '' })
          await api.plats.add({ nom: 'Salade verte', prix: 4.5, idCategorie: cat1.id, description: 'Salade fraîche' })
          await api.plats.add({ nom: 'Soupe du jour', prix: 5, idCategorie: cat1.id, description: 'Soupe maison' })
          await api.plats.add({ nom: 'Pizza Margherita', prix: 12, idCategorie: cat2.id, description: 'Tomate, mozzarella, basilic' })
          await api.plats.add({ nom: 'Poulet rôti', prix: 14, idCategorie: cat2.id, description: 'Accompagné de frites' })
          await api.plats.add({ nom: 'Tiramisu', prix: 6, idCategorie: cat3.id, description: 'Dessert italien' })
          await api.plats.add({ nom: 'Fondant chocolat', prix: 6.5, idCategorie: cat3.id, description: 'Cœur coulant' })
          window.location.reload()
        }}
      />
    )
  }


  return (
    <div className={styles.menu}>
      <h1>Notre menu</h1>
      {categories.length > 0 && (
        <div className={styles.tabs}>
          <button
            type="button"
            className={!selectedCat ? styles.active : ''}
            onClick={() => setSelectedCat(null)}
          >
            Tous
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={selectedCat === c.id ? styles.active : ''}
              onClick={() => setSelectedCat(c.id)}
            >
              {c.nom}
            </button>
          ))}
        </div>
      )}
      <div className={styles.grid}>
        {platsFiltered.map((p) => (
          <article key={p.id} className={styles.card}>
            {p.image && (
              <div className={styles.imgWrap}>
                <img src={p.image} alt={p.nom} />
              </div>
            )}
            <div className={styles.body}>
              <h3>{p.nom}</h3>
              {p.description && <p className={styles.desc}>{p.description}</p>}
              <div className={styles.priceRow}>
                {p.prixPromo != null ? (
                  <>
                    <span className={styles.oldPrice}>{p.prix} €</span>
                    <span className={styles.price}>{p.prixPromo} €</span>
                  </>
                ) : (
                  <span className={styles.price}>{p.prix ?? '—'} €</span>
                )}
              </div>
              <div className={styles.supps}>
                {supplements.length > 0 && (
                  <select
                    multiple
                    className={styles.selectSupp}
                    id={`supp-${p.id}`}
                    aria-label="Suppléments"
                  >
                    {supplements.map((s) => (
                      <option key={s.id} value={JSON.stringify({ id: s.id, nom: s.nom, prix: s.prix ?? 0 })}>
                        {s.nom} (+{s.prix ?? 0} €)
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <button
                type="button"
                className={styles.addBtn}
                onClick={() => {
                  const sel = document.getElementById(`supp-${p.id}`)
                  const chosen = sel ? Array.from(sel.selectedOptions).map((o) => JSON.parse(o.value)) : []
                  addItem(p, 1, chosen)
                }}
              >
                Ajouter au panier
              </button>
            </div>
          </article>
        ))}
      </div>
      {platsFiltered.length === 0 && <p className={styles.empty}>Aucun plat dans cette catégorie.</p>}
    </div>
  )
}
