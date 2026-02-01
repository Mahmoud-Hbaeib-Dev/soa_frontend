import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminContext'
import { api } from '../api/client'
import styles from './Admin.module.css'

const TABS = {
  parametrage: 'Paramétrage',
  menu: 'Menu',
  commandes: 'Commandes',
  contact: 'Contact',
  avis: 'Avis',
  clients: 'Clients',
}

const MENU_SUB_TABS = {
  categories: 'Catégories',
  plats: 'Plats',
  supplements: 'Suppléments',
  supplementsPlats: 'Suppléments par plat',
}

const PARAM_SUB_TABS = {
  caisses: 'Caisses',
  parameters: 'Paramètres',
  nonDisponibilites: 'Non-disponibilités',
}

function normalizeCaisseBody(body) {
  const b = { ...body }
  if (b.montant !== '' && b.montant != null) b.montant = Number(b.montant)
  if (b.idCommande === '') delete b.idCommande
  if (b.date === '') delete b.date
  return b
}

function normalizeParametersBody(body) {
  const b = { ...body }
  if (b.prixLiv !== '' && b.prixLiv != null) b.prixLiv = Number(b.prixLiv)
  if (b.nombrePlacesTotales !== '' && b.nombrePlacesTotales != null) b.nombrePlacesTotales = parseInt(b.nombrePlacesTotales, 10) || 0
  return b
}

export default function Admin() {
  const { admin, isAdminLoggedIn, adminLogout } = useAdminAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('parametrage')
  const [caisses, setCaisses] = useState([])
  const [parameters, setParameters] = useState([])
  const [nonDisponibilites, setNonDisponibilites] = useState([])
  const [categories, setCategories] = useState([])
  const [plats, setPlats] = useState([])
  const [supplements, setSupplements] = useState([])
  const [supplementsPlats, setSupplementsPlats] = useState([])
  const [selectedPlatForSupp, setSelectedPlatForSupp] = useState('')
  const [commandes, setCommandes] = useState([])
  const [contacts, setContacts] = useState([])
  const [avisList, setAvisList] = useState([])
  const [clientsList, setClientsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [commandesError, setCommandesError] = useState(null)
  const [clientsError, setClientsError] = useState(null)
  const [menuSubTab, setMenuSubTab] = useState('categories')
  const [paramSubTab, setParamSubTab] = useState('caisses')
  const [formOpen, setFormOpen] = useState(null) // 'caisse'|'param'|'nonDisp'|'cat'|'plat'|'supp'
  const [editing, setEditing] = useState(null) // { type, id, item }

  const adminApi = admin ? api.admin(admin.email, admin.password) : null

  function loadParametrage() {
    if (!adminApi) return Promise.resolve()
    return Promise.all([
      adminApi.caisses.list().catch(() => []),
      adminApi.parameters.list().catch(() => []),
      adminApi.nonDisponibilites.list().catch(() => []),
    ]).then(([c, p, nd]) => {
      setCaisses(Array.isArray(c) ? c : [])
      setParameters(Array.isArray(p) ? p : [])
      setNonDisponibilites(Array.isArray(nd) ? nd : [])
    })
  }

  function loadMenu() {
    Promise.all([
      api.categories.getActive().catch(() => []),
      api.categories.getInactive().catch(() => []),
      api.plats.getActive().catch(() => []),
      api.plats.getInactive().catch(() => []),
      api.supplements.getActive().catch(() => []),
      api.supplements.getInactive().catch(() => []),
    ]).then(([catA, catI, platA, platI, suppA, suppI]) => {
      setCategories([...(Array.isArray(catA) ? catA : []), ...(Array.isArray(catI) ? catI : [])])
      setPlats([...(Array.isArray(platA) ? platA : []), ...(Array.isArray(platI) ? platI : [])])
      setSupplements([...(Array.isArray(suppA) ? suppA : []), ...(Array.isArray(suppI) ? suppI : [])])
    })
  }

  function loadSupplementsPlats() {
    if (!selectedPlatForSupp) return setSupplementsPlats([])
    api.supplementsPlats.getActiveByPlat(selectedPlatForSupp)
      .then((list) => setSupplementsPlats(Array.isArray(list) ? list : []))
      .catch(() => setSupplementsPlats([]))
  }

  function loadCommandes() {
    if (!adminApi) return
    setCommandesError(null)
    adminApi.commandes.list()
      .then((list) => setCommandes(Array.isArray(list) ? list : []))
      .catch((e) => setCommandesError(e.message || 'Le backend (commande-service) exige une authentification admin pour lister les commandes.'))
  }

  function loadContact() {
    api.contact.list().then((list) => setContacts(Array.isArray(list) ? list : [])).catch(() => setContacts([]))
  }

  function loadAvis() {
    api.avis.list().then((list) => setAvisList(Array.isArray(list) ? list : [])).catch(() => setAvisList([]))
  }

  function loadClients() {
    if (!adminApi) return
    setClientsError(null)
    adminApi.clients.list()
      .then((list) => setClientsList(Array.isArray(list) ? list : []))
      .catch((e) => setClientsError(e.message || 'Backend exige une authentification admin pour lister les clients.'))
  }

  useEffect(() => {
    if (!isAdminLoggedIn || !admin) {
      navigate('/admin/login', { replace: true })
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    loadParametrage()
    loadMenu()
    if (!cancelled) setLoading(false)
    return () => { cancelled = true }
  }, [isAdminLoggedIn, admin, navigate])

  useEffect(() => {
    if (activeTab === 'parametrage' && adminApi) loadParametrage()
    if (activeTab === 'commandes' && adminApi) loadCommandes()
    if (activeTab === 'contact') loadContact()
    if (activeTab === 'avis') loadAvis()
    if (activeTab === 'clients' && adminApi) loadClients()
    if (activeTab === 'menu') loadSupplementsPlats()
  }, [activeTab, adminApi, selectedPlatForSupp])

  if (!isAdminLoggedIn) return null
  if (loading && activeTab === 'parametrage') return <div className={styles.status}>Chargement…</div>
  if (error) return <div className={styles.error}>Erreur : {error}</div>

  function handleLogout() {
    adminLogout()
    window.location.href = '/'
  }

  return (
    <div className={styles.admin}>
      <h1>Espace Admin</h1>
      <p className={styles.sub}>Paramétrage, menu et commandes</p>

      <section className={styles.profile}>
        <h2>Profil admin</h2>
        <div className={styles.profileCard}>
          <p className={styles.profileEmail}>
            <span className={styles.profileLabel}>Connecté en tant que :</span>{' '}
            <strong>{admin?.email ?? '—'}</strong>
          </p>
          <button type="button" onClick={handleLogout} className={styles.btnLogout}>
            Déconnexion
          </button>
        </div>
      </section>

      <div className={styles.tabs}>
        {Object.entries(TABS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={activeTab === key ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'parametrage' && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.subTabs}>
              {Object.entries(PARAM_SUB_TABS).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={paramSubTab === key ? styles.subTabActive : styles.subTab}
                  onClick={() => setParamSubTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className={styles.refreshBtn} onClick={() => loadParametrage()}>
              Actualiser
            </button>
          </div>

          {paramSubTab === 'caisses' && (
            <AdminSection
              title="Caisses"
              items={caisses}
              emptyMsg="Aucune caisse."
              renderItem={(c) => (
                <span>
                  {c.typeVirement || c.description || 'Caisse'} — Montant : {c.montant != null ? `${c.montant} €` : '—'}
                  {c.idCommande && ` — Cde ${c.idCommande}`}
                </span>
              )}
              formOpen={formOpen === 'caisse'}
              onToggleForm={() => setFormOpen(formOpen === 'caisse' ? null : 'caisse')}
              onAdd={async (body) => {
                await adminApi.caisses.add(normalizeCaisseBody(body))
                await loadParametrage()
                setFormOpen(null)
              }}
              onEdit={(item) => setEditing({ type: 'caisse', id: item.id ?? item._id, item })}
              onUpdate={async (id, body) => {
                await adminApi.caisses.update(id, normalizeCaisseBody(body))
                await loadParametrage()
                setEditing(null)
              }}
              addFormFields={[
                { name: 'typeVirement', label: 'Type virement', type: 'text' },
                { name: 'montant', label: 'Montant (€)', type: 'number' },
                { name: 'description', label: 'Description', type: 'text' },
                { name: 'idCommande', label: 'ID commande (optionnel)', type: 'text' },
                { name: 'date', label: 'Date (optionnel, YYYY-MM-DDTHH:mm)', type: 'text' },
              ]}
              editing={editing?.type === 'caisse' ? editing : null}
              onCloseEdit={() => setEditing(null)}
            />
          )}

          {paramSubTab === 'parameters' && (
            <AdminSection
              title="Paramètres du site"
              items={parameters}
              emptyMsg="Aucun paramètre."
              renderItem={(p) => (
                <span>
                  {p.nom || 'Paramètres'} — {p.email ?? ''} — {p.telephone ?? ''}
                  {p.prixLiv != null && ` — Livraison ${p.prixLiv} €`}
                </span>
              )}
              formOpen={formOpen === 'param'}
              onToggleForm={() => setFormOpen(formOpen === 'param' ? null : 'param')}
              onAdd={async (body) => {
                await adminApi.parameters.add(normalizeParametersBody(body))
                await loadParametrage()
                setFormOpen(null)
              }}
              onEdit={(item) => setEditing({ type: 'param', id: item.id ?? item._id, item })}
              onUpdate={async (id, body) => {
                await adminApi.parameters.update(id, normalizeParametersBody(body))
                await loadParametrage()
                setEditing(null)
              }}
              addFormFields={[
                { name: 'nom', label: 'Nom', type: 'text' },
                { name: 'logo', label: 'Logo (URL)', type: 'text' },
                { name: 'email', label: 'Email', type: 'text' },
                { name: 'telephone', label: 'Téléphone', type: 'text' },
                { name: 'rib', label: 'RIB', type: 'text' },
                { name: 'mf', label: 'MF', type: 'text' },
                { name: 'fax', label: 'Fax', type: 'text' },
                { name: 'site', label: 'Site (URL)', type: 'text' },
                { name: 'adresse', label: 'Adresse', type: 'text' },
                { name: 'caisse', label: 'Caisse', type: 'text' },
                { name: 'prixLiv', label: 'Prix livraison (€)', type: 'number' },
                { name: 'nombrePlacesTotales', label: 'Nombre de places', type: 'number' },
              ]}
              editing={editing?.type === 'param' ? editing : null}
              onCloseEdit={() => setEditing(null)}
            />
          )}

          {paramSubTab === 'nonDisponibilites' && (
            <AdminSection
              title="Non-disponibilités"
              items={nonDisponibilites}
              emptyMsg="Aucune non-disponibilité."
              renderItem={(nd) => (
                <span>
                  {nd.dateDebut} → {nd.dateFin} : {nd.cause || '—'}
                </span>
              )}
              formOpen={formOpen === 'nonDisp'}
              onToggleForm={() => setFormOpen(formOpen === 'nonDisp' ? null : 'nonDisp')}
              onAdd={async (body) => {
                await adminApi.nonDisponibilites.add(body)
                await loadParametrage()
                setFormOpen(null)
              }}
              onEdit={(item) => setEditing({ type: 'nonDisp', id: item.id ?? item._id, item })}
              onUpdate={async (id, body) => {
                await adminApi.nonDisponibilites.update(id, body)
                await loadParametrage()
                setEditing(null)
              }}
              addFormFields={[
                { name: 'dateDebut', label: 'Date début (YYYY-MM-DD)', type: 'text' },
                { name: 'dateFin', label: 'Date fin (YYYY-MM-DD)', type: 'text' },
                { name: 'cause', label: 'Cause', type: 'text' },
              ]}
              editing={editing?.type === 'nonDisp' ? editing : null}
              onCloseEdit={() => setEditing(null)}
            />
          )}
        </>
      )}

      {activeTab === 'menu' && (
        <>
          <div className={styles.subTabs}>
            {Object.entries(MENU_SUB_TABS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={menuSubTab === key ? styles.subTabActive : styles.subTab}
                onClick={() => setMenuSubTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {menuSubTab === 'categories' && (
            <AdminMenuSection
              title="Catégories"
              items={categories}
              emptyMsg="Aucune catégorie."
              renderItem={(c) => `${c.nom} ${c.archive === false ? '(inactive)' : ''}`}
              onReload={loadMenu}
              addPayload={{ nom: '', image: '' }}
              fields={[
                { name: 'nom', label: 'Nom', type: 'text' },
                { name: 'image', label: 'Image (URL)', type: 'text' },
              ]}
              addApi={api.categories.add}
              updateApi={api.categories.update}
              updateArchiveApi={api.categories.updateArchive}
            />
          )}

          {menuSubTab === 'plats' && (
            <AdminMenuSection
              title="Plats"
              items={plats}
              emptyMsg="Aucun plat."
              renderItem={(p) => `${p.nom} — ${p.prix ?? 0} € ${p.archive === false ? '(inactif)' : ''}`}
              onReload={loadMenu}
              addPayload={{ nom: '', image: '', prix: 0, description: '', idCategorie: categories[0]?.id || '' }}
              fields={[
                { name: 'nom', label: 'Nom', type: 'text' },
                { name: 'prix', label: 'Prix', type: 'number' },
                { name: 'description', label: 'Description', type: 'text' },
                { name: 'idCategorie', label: 'ID catégorie', type: 'text' },
              ]}
              addApi={api.plats.add}
              updateApi={api.plats.update}
              updateArchiveApi={api.plats.updateArchive}
            />
          )}

          {menuSubTab === 'supplements' && (
            <AdminMenuSection
              title="Suppléments"
              items={supplements}
              emptyMsg="Aucun supplément."
              renderItem={(s) => `${s.nom} — +${s.prix ?? 0} € ${s.archive === false ? '(inactif)' : ''}`}
              onReload={loadMenu}
              addPayload={{ nom: '', image: '', prix: 0 }}
              fields={[
                { name: 'nom', label: 'Nom', type: 'text' },
                { name: 'prix', label: 'Prix', type: 'number' },
              ]}
              addApi={api.supplements.add}
              updateApi={api.supplements.update}
              updateArchiveApi={api.supplements.updateArchive}
            />
          )}

          {menuSubTab === 'supplementsPlats' && (
            <section className={styles.section}>
              <h2>Suppléments par plat</h2>
              <p className={styles.hint}>Choisissez un plat pour afficher et gérer les suppléments associés (activer/archiver ou en ajouter).</p>
              <label className={styles.selectLabel}>
                Plat
                <select
                  value={selectedPlatForSupp}
                  onChange={(e) => setSelectedPlatForSupp(e.target.value)}
                  className={styles.select}
                >
                  <option value="">— Choisir un plat —</option>
                  {plats.map((p) => (
                    <option key={p.id ?? p._id} value={p.id ?? p._id}>{p.nom}</option>
                  ))}
                </select>
              </label>
              {selectedPlatForSupp && (
                <>
                  <button type="button" className={styles.refreshBtn} onClick={loadSupplementsPlats}>Actualiser</button>
                  {supplementsPlats.length === 0 ? (
                    <p className={styles.empty}>Aucun supplément lié à ce plat. Utilisez le formulaire ci‑dessous pour en ajouter.</p>
                  ) : (
                    <ul className={styles.list}>
                      {supplementsPlats.map((sp) => {
                        const supp = supplements.find((s) => (s.id ?? s._id) === sp.idSupplement)
                        return (
                          <li key={sp.id ?? sp._id} className={styles.listRow}>
                            <span>{supp?.nom ?? sp.idSupplement} {sp.archive === false ? '(inactif)' : ''}</span>
                            <button
                              type="button"
                              className={styles.btnSmall}
                              onClick={() => api.supplementsPlats.updateArchive(sp.id ?? sp._id, !sp.archive).then(loadSupplementsPlats)}
                            >
                              {sp.archive === false ? 'Activer' : 'Archiver'}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  <AdminSupplementsPlatsAdd
                    platId={selectedPlatForSupp}
                    supplements={supplements}
                    onAdded={loadSupplementsPlats}
                    addApi={api.supplementsPlats.add}
                  />
                </>
              )}
            </section>
          )}
        </>
      )}

      {activeTab === 'commandes' && (
        <section className={styles.section}>
          <h2>Commandes</h2>
          {commandesError && (
            <p className={styles.hint}>{commandesError}</p>
          )}
          {!commandesError && commandes.length === 0 && (
            <p className={styles.empty}>Aucune commande.</p>
          )}
          {!commandesError && commandes.length > 0 && (
            <ul className={styles.list}>
              {commandes.map((cmd) => (
                <li key={cmd.id} className={styles.commandeRow}>
                  <span>#{cmd.id?.slice(-6)} — Client: {cmd.id_client} — {cmd.prix != null ? `${cmd.prix} €` : ''} — État: {cmd.etat ?? 0}</span>
                  <select
                    value={cmd.etat ?? 0}
                    onChange={(e) => {
                      const etat = parseInt(e.target.value, 10)
                      adminApi.commandes.updateEtat(cmd.id, etat).then(loadCommandes)
                    }}
                  >
                    <option value={0}>En attente</option>
                    <option value={1}>Accepter (Confirmée)</option>
                    <option value={4}>Refuser (Refusée)</option>
                    <option value={2}>En préparation</option>
                    <option value={3}>Livrée</option>
                  </select>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={styles.refreshBtn} onClick={loadCommandes}>
            Actualiser
          </button>
        </section>
      )}

      {activeTab === 'contact' && (
        <section className={styles.section}>
          <h2>Messages contact</h2>
          <button type="button" className={styles.refreshBtn} onClick={loadContact}>Actualiser</button>
          {contacts.length === 0 ? (
            <p className={styles.empty}>Aucun message.</p>
          ) : (
            <ul className={styles.list}>
              {contacts.map((c) => (
                <li key={c._id || c.id} className={styles.listRow}>
                  <span>
                    {c.email} — {c.sujet} — {c.etat === 1 ? 'Traité' : 'Non traité'}
                  </span>
                  {c.etat !== 1 && (
                    <button
                      type="button"
                      className={styles.btnSmall}
                      onClick={() => api.contact.updateEtat(c._id || c.id).then(loadContact)}
                    >
                      Marquer traité
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {activeTab === 'avis' && (
        <section className={styles.section}>
          <h2>Avis clients</h2>
          <button type="button" className={styles.refreshBtn} onClick={loadAvis}>Actualiser</button>
          {avisList.length === 0 ? (
            <p className={styles.empty}>Aucun avis.</p>
          ) : (
            <ul className={styles.list}>
              {avisList.map((a) => (
                <li key={a._id || a.id} className={styles.listRow}>
                  <span>
                    {a.type_avi && <strong>[{a.type_avi === 'restaurant' ? 'Restaurant' : a.type_avi === 'service' ? 'Service' : a.type_avi === 'menu' ? 'Menu / Plats' : a.type_avi}] </strong>}
                    {a.avis} — Note: {a.note ?? '—'} {a.archive ? '(archivé)' : ''}
                  </span>
                  {!a.archive && (
                    <button
                      type="button"
                      className={styles.btnSmall}
                      onClick={() => api.avis.updateArchive(a._id || a.id, true).then(loadAvis)}
                    >
                      Archiver
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {activeTab === 'clients' && (
        <section className={styles.section}>
          <h2>Clients</h2>
          {clientsError && <p className={styles.hint}>{clientsError}</p>}
          {!clientsError && clientsList.length === 0 && <p className={styles.empty}>Aucun client.</p>}
          {!clientsError && clientsList.length > 0 && (
            <ul className={styles.list}>
              {clientsList.map((c) => (
                <li key={c.id}>
                  {c.nom} {c.prenom} — {c.email}
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={styles.refreshBtn} onClick={loadClients}>Actualiser</button>
        </section>
      )}

      <p className={styles.foot}>
        <Link to="/">Retour à l'accueil</Link>
      </p>
    </div>
  )
}

function AdminSection({
  title,
  items,
  emptyMsg,
  renderItem,
  formOpen,
  onToggleForm,
  onAdd,
  onEdit,
  onUpdate,
  addFormFields,
  editing,
  onCloseEdit,
}) {
  const [formData, setFormData] = useState({})
  const [editData, setEditData] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [addError, setAddError] = useState(null)
  const [updateError, setUpdateError] = useState(null)

  useEffect(() => {
    if (editing?.item) setEditData(editing.item)
    if (editing) setUpdateError(null)
  }, [editing])

  useEffect(() => {
    if (formOpen) {
      setFormData({})
      setAddError(null)
    }
  }, [formOpen])

  async function handleAdd(e) {
    e.preventDefault()
    setAddError(null)
    setSubmitting(true)
    try {
      await onAdd(formData)
      setFormData({})
    } catch (err) {
      setAddError(err.message || 'Erreur lors de l\'ajout')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdate(e) {
    e.preventDefault()
    if (!editing) return
    setUpdateError(null)
    setSubmitting(true)
    try {
      await onUpdate(editing.id, editData)
    } catch (err) {
      setUpdateError(err.message || 'Erreur lors de l\'enregistrement')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {items.length === 0 && !formOpen ? (
        <p className={styles.empty}>{emptyMsg}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id ?? item._id} className={styles.listRow}>
              {renderItem(item)}
              <button type="button" className={styles.btnSmall} onClick={() => onEdit(item)}>Modifier</button>
            </li>
          ))}
        </ul>
      )}
      {addError && <p className={styles.hint} role="alert">{addError}</p>}
      {!formOpen ? (
        <button type="button" className={styles.addBtn} onClick={onToggleForm}>+ Ajouter</button>
      ) : (
        <form onSubmit={handleAdd} className={styles.form}>
          {addFormFields.map((f) => (
            <label key={f.name}>
              {f.label}
              <input
                type={f.type}
                value={formData[f.name] ?? ''}
                onChange={(e) => setFormData((d) => ({ ...d, [f.name]: e.target.value }))}
              />
            </label>
          ))}
          <div>
            <button type="submit" disabled={submitting}>Enregistrer</button>
            <button type="button" onClick={onToggleForm}>Annuler</button>
          </div>
        </form>
      )}
      {editing && (
        <form onSubmit={handleUpdate} className={styles.form}>
          <h3>Modifier</h3>
          {updateError && <p className={styles.hint} role="alert">{updateError}</p>}
          {addFormFields.map((f) => (
            <label key={f.name}>
              {f.label}
              <input
                type={f.type}
                value={editData[f.name] ?? ''}
                onChange={(e) => setEditData((d) => ({ ...d, [f.name]: e.target.value }))}
              />
            </label>
          ))}
          <div>
            <button type="submit" disabled={submitting}>Enregistrer</button>
            <button type="button" onClick={onCloseEdit}>Annuler</button>
          </div>
        </form>
      )}
    </section>
  )
}

function AdminMenuSection({
  title,
  items,
  emptyMsg,
  renderItem,
  onReload,
  addPayload,
  fields,
  addApi,
  updateApi,
  updateArchiveApi,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [formData, setFormData] = useState(addPayload)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleAdd(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await addApi(formData)
      onReload()
      setFormOpen(false)
      setFormData(addPayload)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdate(e) {
    e.preventDefault()
    if (!editing) return
    setSubmitting(true)
    try {
      await updateApi(editing.id, { ...editing, ...editing.form })
      onReload()
      setEditing(null)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {items.length === 0 && !formOpen ? (
        <p className={styles.empty}>{emptyMsg}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.listRow}>
              {renderItem(item)}
              <button type="button" className={styles.btnSmall} onClick={() => setEditing({ ...item, form: { ...item } })}>Modifier</button>
              <button
                type="button"
                className={styles.btnSmall}
                onClick={() => updateArchiveApi(item.id, !item.archive).then(onReload)}
              >
                {item.archive === false ? 'Activer' : 'Archiver'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!formOpen ? (
        <button type="button" className={styles.addBtn} onClick={() => setFormOpen(true)}>+ Ajouter</button>
      ) : (
        <form onSubmit={handleAdd} className={styles.form}>
          {fields.map((f) => (
            <label key={f.name}>
              {f.label}
              <input
                type={f.type}
                value={formData[f.name] ?? ''}
                onChange={(e) => setFormData((d) => ({ ...d, [f.name]: f.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value }))}
              />
            </label>
          ))}
          <div>
            <button type="submit" disabled={submitting}>Enregistrer</button>
            <button type="button" onClick={() => setFormOpen(false)}>Annuler</button>
          </div>
        </form>
      )}
      {editing && (
        <form onSubmit={handleUpdate} className={styles.form}>
          <h3>Modifier</h3>
          {fields.map((f) => (
            <label key={f.name}>
              {f.label}
              <input
                type={f.type}
                value={editing.form[f.name] ?? ''}
                onChange={(e) => setEditing((e2) => ({
                  ...e2,
                  form: { ...e2.form, [f.name]: f.type === 'number' ? parseFloat(e.target.value) : e.target.value },
                }))}
              />
            </label>
          ))}
          <div>
            <button type="submit" disabled={submitting}>Enregistrer</button>
            <button type="button" onClick={() => setEditing(null)}>Annuler</button>
          </div>
        </form>
      )}
    </section>
  )
}

function AdminSupplementsPlatsAdd({ platId, supplements, onAdded, addApi }) {
  const [idSupplement, setIdSupplement] = useState('')
  const [submitting, setSubmitting] = useState(false)
  function handleSubmit(e) {
    e.preventDefault()
    if (!idSupplement) return
    setSubmitting(true)
    addApi({ idPlat: platId, idSupplement })
      .then(() => {
        setIdSupplement('')
        onAdded()
      })
      .catch(() => {})
      .finally(() => setSubmitting(false))
  }
  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3>Lier un supplément à ce plat</h3>
      <label>
        Supplément
        <select value={idSupplement} onChange={(e) => setIdSupplement(e.target.value)} required>
          <option value="">— Choisir —</option>
          {supplements.map((s) => (
            <option key={s.id ?? s._id} value={s.id ?? s._id}>{s.nom} (+{s.prix ?? 0} €)</option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={submitting}>Ajouter</button>
    </form>
  )
}
