import { useState } from 'react'
import { api } from '../api/client'
import styles from './Contact.module.css'

export default function Contact() {
  const [form, setForm] = useState({ email: '', sujet: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await api.contact.send({
        email: form.email,
        sujet: form.sujet,
        contenue: form.message,
      })
      setSent(true)
      setForm({ email: '', sujet: '', message: '' })
    } catch (err) {
      setError(err.message || 'Envoi impossible')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className={styles.wrap}>
        <h1>Contact</h1>
        <div className={styles.success}>
          Message envoyé. Nous vous répondrons dès que possible.
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <h1>Nous contacter</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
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
          Sujet
          <input
            value={form.sujet}
            onChange={(e) => update('sujet', e.target.value)}
            required
          />
        </label>
        <label>
          Message
          <textarea
            value={form.message}
            onChange={(e) => update('message', e.target.value)}
            rows={5}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Envoi…' : 'Envoyer'}
        </button>
      </form>
    </div>
  )
}
