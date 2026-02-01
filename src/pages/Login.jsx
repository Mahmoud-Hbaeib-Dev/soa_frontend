import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import styles from './Auth.module.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const data = await api.clients.login(email, password)
      const client = data.client ?? data
      const token = data.token ?? null
      login(client, token)
      navigate('/')
    } catch (err) {
      const msg = err.message || ''
      if (msg.includes('500') || msg.includes('Internal Server Error')) {
        setError('Service indisponible. Vérifiez que le backend (Commande Service) et MongoDB sont démarrés.')
      } else if (msg.includes('404') || msg.includes('introuvable')) {
        setError('Email ou mot de passe incorrect. Utilisez un compte créé via Inscription.')
      } else {
        setError(msg || 'Connexion impossible')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrap}>
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
      <p className={styles.foot}>
        Pas de compte ? <Link to="/register">S'inscrire</Link> (ce formulaire est pour les clients, pas l'admin).
      </p>
    </div>
  )
}
