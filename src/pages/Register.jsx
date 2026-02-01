import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import styles from './Auth.module.css'

export default function Register() {
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    telephone: '',
    adresse: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const data = await api.clients.register(form)
      const client = data.client ?? data
      const token = data.token ?? null
      login(client, token)
      navigate('/')
    } catch (err) {
      const msg = err.message || ''
      if (msg.includes('500') || msg.includes('Internal Server Error')) {
        setError('Service indisponible. Vérifiez que le backend (Commande Service) et MongoDB sont démarrés.')
      } else {
        setError(msg || 'Inscription impossible')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrap}>
      <h1>Inscription</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>
          Nom
          <input
            value={form.nom}
            onChange={(e) => update('nom', e.target.value)}
            required
          />
        </label>
        <label>
          Prénom
          <input
            value={form.prenom}
            onChange={(e) => update('prenom', e.target.value)}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            required
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
          />
        </label>
        <label>
          Téléphone
          <input
            type="tel"
            value={form.telephone}
            onChange={(e) => update('telephone', e.target.value)}
          />
        </label>
        <label>
          Adresse
          <input
            value={form.adresse}
            onChange={(e) => update('adresse', e.target.value)}
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Inscription…' : "S'inscrire"}
        </button>
      </form>
      <p className={styles.foot}>
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </div>
  )
}
