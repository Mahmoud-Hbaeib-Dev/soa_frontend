import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useAdminAuth } from '../context/AdminContext'
import styles from './Layout.module.css'

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count } = useCart()
  const { client, logout, isLoggedIn } = useAuth()
  const { adminLogout, isAdminLoggedIn } = useAdminAuth()

  const handleLogout = () => {
    logout()
    adminLogout()
    window.location.href = '/'
  }

  const closeMenu = () => setMenuOpen(false)

  const navLinkClass = ({ isActive }) => (isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink)

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          Maybadal Il Mood Ken Il Food
        </Link>

        <button
          type="button"
          className={styles.menuToggle}
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Menu"
        >
          <span className={styles.menuToggleBar} />
          <span className={styles.menuToggleBar} />
          <span className={styles.menuToggleBar} />
        </button>

        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`} aria-label="Navigation principale">
          <div className={styles.navLinks}>
            <NavLink to="/" className={navLinkClass} end onClick={closeMenu}>Accueil</NavLink>
            <NavLink to="/menu" className={navLinkClass} onClick={closeMenu}>Menu</NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={closeMenu}>Contact</NavLink>
            {!isLoggedIn && !isAdminLoggedIn && (
              <NavLink to="/admin" className={navLinkClass} onClick={closeMenu}>Admin</NavLink>
            )}
          </div>
          <div className={styles.navDivider} aria-hidden="true" />
          <div className={styles.navActions}>
            {isLoggedIn && (
              <NavLink to="/profile" className={navLinkClass} onClick={closeMenu}>
                Mon compte
              </NavLink>
            )}
            {isAdminLoggedIn && (
              <NavLink to="/admin" className={navLinkClass} onClick={closeMenu}>
                Admin / Profil
              </NavLink>
            )}
            {!isLoggedIn && !isAdminLoggedIn && (
              <>
                <NavLink to="/login" className={navLinkClass} onClick={closeMenu}>Connexion</NavLink>
                <NavLink to="/register" className={navLinkClass} onClick={closeMenu}>Inscription</NavLink>
              </>
            )}
            {(isLoggedIn || isAdminLoggedIn) && (
              <button type="button" onClick={handleLogout} className={styles.btnOut}>
                Déconnexion
              </button>
            )}
            <Link to="/cart" className={styles.cart} onClick={closeMenu}>
              <span className={styles.cartIcon} aria-hidden="true">🛒</span>
              Panier {count > 0 && <span className={styles.badge}>{count}</span>}
            </Link>
          </div>
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <p>© Maybadal Il Mood Ken Il Food — Tous droits réservés</p>
      </footer>
    </div>
  )
}
