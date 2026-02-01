import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminContext'
import styles from './Auth.module.css'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const { adminLogin } = useAdminAuth()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password.trim()) {
      setError('Email et mot de passe requis.')
      return
    }
    adminLogin({ email: email.trim(), password })
    navigate('/admin', { replace: true })
  }

  return (
    <div className={styles.wrap}>
      <h1>Connexion Admin</h1>
      <p className={styles.hint}>
        Compte par défaut : <strong>nazzouha@gmail.com</strong> / <strong>nazzouha assoulaa</strong>
      </p>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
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
        <button type="submit">
          Se connecter (admin)
        </button>
      </form>
      <p className={styles.foot}>
        <Link to="/">Retour à l'accueil</Link>
      </p>
    </div>
  )
}
