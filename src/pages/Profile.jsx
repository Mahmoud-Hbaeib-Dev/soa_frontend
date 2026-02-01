import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'
import styles from './Profile.module.css'

const ETAT_LABELS = { 0: 'En attente', 1: 'Confirmée', 2: 'En préparation', 3: 'Livrée', 4: 'Refusée' }

export default function Profile() {
  const { client, token, login, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [commandes, setCommandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [commandesLoading, setCommandesLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', adresse: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isLoggedIn || !client) {
      navigate('/login', { replace: true })
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    api.clients
      .getById(client.id)
      .then((data) => {
        if (!cancelled) {
          setProfile(data)
          setForm({
            nom: data.nom ?? '',
            prenom: data.prenom ?? '',
            telephone: data.telephone ?? '',
            adresse: data.adresse ?? '',
          })
        }
      })
      .catch((e) => {
        if (!cancelled) {
          const msg = e.message || ''
          const backendUnreachable = msg.includes('Connection refused') || msg.includes('8082') || msg.includes('Failed to fetch') || msg.includes('NetworkError')
          setError(backendUnreachable
            ? 'Le service backend (commande-service) ne répond pas. Démarrez-le (ex. start-all.bat) puis réessayez.'
            : (msg.slice(0, 200) || 'Impossible de charger le profil.'))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [isLoggedIn, client, navigate])

  useEffect(() => {
    if (!isLoggedIn || !client) return
    setCommandesLoading(true)
    api.commandes
      .getAll()
      .then((list) => setCommandes(Array.isArray(list) ? list : []))
      .catch(() => setCommandes([]))
      .finally(() => setCommandesLoading(false))
  }, [isLoggedIn, client])

  if (!isLoggedIn) return null

  async function handleSave(e) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const updated = await api.clients.update(client.id, {
        nom: form.nom,
        prenom: form.prenom,
        telephone: form.telephone,
        adresse: form.adresse,
        email: profile.email,
      })
      login(updated, token)
      setProfile(updated)
      setEditing(false)
    } catch (e) {
      setError(e.message || 'Erreur lors de la mise à jour.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className={styles.wrap}><p className={styles.status}>Chargement du profil…</p></div>
  if (error && !profile) {
    return (
      <div className={styles.wrap}>
        <h1>Mon compte</h1>
        <p className={styles.error}>{error}</p>
        <p className={styles.hint}>Assurez-vous que l’API Gateway (port 9000) et le commande-service (port 8082) sont démarrés.</p>
        <p className={styles.foot}><Link to="/">Retour à l'accueil</Link></p>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <h1>Mon compte</h1>
      <p className={styles.sub}>Vos informations et historique des commandes.</p>

      <section className={styles.section}>
        <h2>Informations personnelles</h2>
        {!editing ? (
          <div className={styles.card}>
            <p><strong>Nom</strong> : {profile?.nom ?? '—'}</p>
            <p><strong>Prénom</strong> : {profile?.prenom ?? '—'}</p>
            <p><strong>Email</strong> : {profile?.email ?? '—'}</p>
            <p><strong>Téléphone</strong> : {profile?.telephone ?? '—'}</p>
            <p><strong>Adresse</strong> : {profile?.adresse ?? '—'}</p>
            <button type="button" className={styles.btnEdit} onClick={() => setEditing(true)}>
              Modifier mes informations
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className={styles.form}>
            {error && <p className={styles.error}>{error}</p>}
            <label>
              Nom
              <input value={form.nom} onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))} />
            </label>
            <label>
              Prénom
              <input value={form.prenom} onChange={(e) => setForm((f) => ({ ...f, prenom: e.target.value }))} />
            </label>
            <label>
              Téléphone
              <input value={form.telephone} onChange={(e) => setForm((f) => ({ ...f, telephone: e.target.value }))} />
            </label>
            <label>
              Adresse
              <input value={form.adresse} onChange={(e) => setForm((f) => ({ ...f, adresse: e.target.value }))} />
            </label>
            <p className={styles.hint}>L’email ne peut pas être modifié ici.</p>
            <div className={styles.actions}>
              <button type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
              <button type="button" onClick={() => { setEditing(false); setError(null); setForm({ nom: profile?.nom ?? '', prenom: profile?.prenom ?? '', telephone: profile?.telephone ?? '', adresse: profile?.adresse ?? '' }); }}>
                Annuler
              </button>
            </div>
          </form>
        )}
      </section>

      <section className={styles.section}>
        <h2>Mes commandes</h2>
        {commandesLoading ? (
          <p className={styles.status}>Chargement des commandes…</p>
        ) : commandes.length === 0 ? (
          <p className={styles.empty}>Vous n’avez pas encore passé de commande.</p>
        ) : (
          <ul className={styles.list}>
            {commandes.map((cmd) => (
              <li key={cmd.id} className={styles.commandeItem}>
                <span className={styles.commandeId}>Commande #{cmd.id?.slice(-8)}</span>
                <span className={styles.commandePrix}>{cmd.prix != null ? `${cmd.prix.toFixed(2)} €` : '—'}</span>
                <span className={styles.commandeEtat}>{ETAT_LABELS[cmd.etat] ?? cmd.etat}</span>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.foot}>
          <Link to="/menu">Voir le menu</Link>
          {' · '}
          <Link to="/cart">Panier</Link>
        </p>
      </section>
    </div>
  )
}
