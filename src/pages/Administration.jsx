import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowLeft,
  FaBars,
  FaChartBar,
  FaCog,
  FaExternalLinkAlt,
  FaGem,
  FaHistory,
  FaImages,
  FaRegEnvelope,
  FaRegFileAlt,
  FaSignOutAlt,
  FaShieldAlt,
  FaTh,
  FaTimes,
} from 'react-icons/fa'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { isSupabaseConfigured, supabase } from '../services/supabase'
import { signInAdmin } from '../services/adminAuth'
import { useSettings } from '../context/SettingsContext'
import AnalyticsDashboard from '../components/admin/AnalyticsDashboard'
import { ActivityLog, MessagesInbox, ProjectManager, SiteSettingsEditor } from '../components/admin/ManagementSections'
import { asset } from '../utils'

const EMPTY_ENTRY = {
  type: 'articles',
  title: '',
  title_en: '',
  slug: '',
  description: '',
  description_en: '',
  date: new Date().toISOString().slice(0, 10),
  publish_at: '',
  category: '',
  tags: '',
  cover: '',
  body: '',
  body_en: '',
  status: 'draft',
}

const copy = {
  title: 'Administration',
  subtitle: 'Gérez les articles, actualités et médias de votre portfolio.',
  signOut: 'Déconnexion',
  overview: 'Vue d’ensemble',
  entries: 'Publications',
  media: 'Médiathèque',
  projects: 'Projets',
  messages: 'Messages',
  settings: 'Paramètres',
  activity: 'Activité',
  visits: 'Fréquentation',
  create: 'Nouvelle publication',
  edit: 'Modifier',
  delete: 'Supprimer',
  save: 'Enregistrer',
  publish: 'Publier',
  draft: 'Brouillon',
  published: 'Publié',
  all: 'Tous',
  news: 'Actualités',
  articles: 'Articles',
  type: 'Type',
  titleField: 'Titre',
  slug: 'Identifiant URL',
  description: 'Résumé',
  date: 'Date de publication',
  category: 'Catégorie',
  tags: 'Mots-clés (séparés par des virgules)',
  cover: 'Image de couverture (URL)',
  body: 'Contenu (Markdown)',
  upload: 'Téléverser une image',
  empty: 'Aucune publication pour le moment.',
  loading: 'Chargement…',
  publishedCount: 'Publications en ligne',
  draftsCount: 'Brouillons',
  totalCount: 'Total des publications',
  recent: 'Dernières publications',
  visitSite: 'Voir le site',
  back: 'Retour aux publications',
  configError: 'Supabase n’est pas configuré. Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY à votre environnement.',
  accessDenied: 'Ce compte n’a pas accès à l’administration. Demandez à un administrateur de l’ajouter dans la table admin_users.',
  loginError: 'Connexion impossible. Vérifiez vos identifiants.',
  saveError: 'Enregistrement impossible.',
  deleteConfirm: 'Supprimer définitivement cette publication ?',
  mediaHint: 'Les images téléversées dans le stockage Supabase peuvent être réutilisées dans une publication.',
  saved: 'Modifications enregistrées.',
  search: 'Rechercher une publication…',
  previous: 'Précédent',
  next: 'Suivant',
}

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function formatDate(value) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
}

function toLocalDateTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function AdminSignIn({ onSignedIn, recovery = false, onPasswordUpdated }) {
  const { t, lang, toggleLang } = useSettings()
  const login = t.adminLogin
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    if (recovery) {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      setBusy(false)
      if (updateError) {
        setError(updateError.message)
        return
      }
      setNotice(login.passwordUpdated)
      onPasswordUpdated()
    } else {
      const result = await signInAdmin(email, password)
      setBusy(false)
      if (result.status === 'invalid') {
        setError(copy.loginError)
        return
      }
      if (result.status === 'locked') {
        const minutes = Math.max(1, Math.ceil(result.retryAfterSeconds / 60))
        setError(t.adminLogin.locked.replace('{minutes}', minutes))
        return
      }
      if (result.status !== 'signed-in') {
        setError(t.adminLogin.unavailable)
        return
      }
      onSignedIn(result.user)
    }
  }

  async function sendResetLink() {
    setBusy(true)
    setError('')
    setNotice('')
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/ae9`,
    })
    setBusy(false)
    if (resetError) {
      setError(resetError.message)
      return
    }
    setNotice(login.resetSent)
  }

  return (
    <main className="admin-login">
      <header className="admin-login-header">
        <Link className="admin-login-brand" to="/" aria-label={login.backToSite}>
          <img src={asset('images/vka-badge.svg')} alt="" aria-hidden="true" width="42" height="42" />
          <span>
            <strong>Alex K. VEGBE</strong>
            <small>{login.brandSubtitle}</small>
          </span>
        </Link>
        <div className="admin-login-controls">
          <div className="admin-login-language" role="group" aria-label={login.languageLabel}>
            <button type="button" aria-pressed={lang === 'fr'} onClick={() => { if (lang !== 'fr') toggleLang() }}>FR</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => { if (lang !== 'en') toggleLang() }}>EN</button>
          </div>
          <Link className="admin-login-site-link" to="/">
            <FaArrowLeft aria-hidden="true" />
            {login.backToSite}
          </Link>
        </div>
      </header>

      <div className="admin-login-layout">
        <section className="admin-login-hero" aria-labelledby="admin-login-hero-title">
          <div className="admin-login-hero-content">
            <span className="admin-login-kicker">{login.heroEyebrow}</span>
            <h2 id="admin-login-hero-title">{login.heroTitle}</h2>
            <p>{login.heroDescription}</p>
          </div>
          <div className="admin-login-trust">
            <FaShieldAlt aria-hidden="true" />
            <span>{login.heroFooter}</span>
          </div>
        </section>

        <section className="admin-login-panel" aria-label={recovery ? login.newPassword : login.title}>
          <form className="admin-login-card" onSubmit={submit}>
            <span className="admin-login-icon"><FaShieldAlt aria-hidden="true" /></span>
            <span className="admin-login-eyebrow">{login.eyebrow}</span>
            <h1>{recovery ? login.newPassword : login.title}</h1>
            <p className="admin-login-description">{recovery ? login.recoveryDescription : login.description}</p>
            {!recovery && (
              <label className="admin-login-field">
                {login.email}
                <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
            )}
            <label className="admin-login-field">
              {recovery ? login.newPassword : login.password}
              <input
                type="password"
                minLength={recovery ? 10 : undefined}
                autoComplete={recovery ? 'new-password' : 'current-password'}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && <p className="admin-error" role="alert">{error}</p>}
            {notice && <p className="admin-success" role="status">{notice}</p>}
            <button className="admin-primary-button admin-login-submit" type="submit" disabled={busy}>
              {busy ? login.loading : login.connect}
            </button>
            {!recovery && (
              <button className="admin-login-forgot" type="button" onClick={sendResetLink} disabled={busy || !email}>
                {login.forgotPassword}
              </button>
            )}
          </form>
        </section>
      </div>
    </main>
  )
}

function EntryEditor({ entry, onCancel, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY_ENTRY,
    ...entry,
    publish_at: entry?.publish_at ? toLocalDateTime(entry.publish_at) : '',
    tags: (entry?.tags || []).join(', '),
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [preview, setPreview] = useState(false)

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'title' && !entry ? { slug: slugify(value) } : {}),
    }))
  }

  async function save(status = form.status) {
    setBusy(true)
    setError('')
    setNotice('')
    const payload = {
      type: form.type,
      title: form.title.trim(),
      title_en: form.title_en.trim(),
      slug: slugify(form.slug),
      description: form.description.trim(),
      description_en: form.description_en.trim(),
      date: form.date,
      publish_at: form.publish_at ? new Date(form.publish_at).toISOString() : null,
      category: form.category.trim(),
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      cover: form.cover.trim(),
      body: form.body.trim(),
      body_en: form.body_en.trim(),
      status,
    }
    const query = entry?.id
      ? supabase.from('editorial_entries').update(payload).eq('id', entry.id)
      : supabase.from('editorial_entries').insert(payload)
    const { data, error: saveError } = await query.select().single()
    setBusy(false)
    if (saveError) {
      setError(saveError.code === '23505' ? 'Cet identifiant URL est déjà utilisé.' : `${copy.saveError} ${saveError.message}`)
      return
    }
    setNotice(copy.saved)
    onSaved(data)
  }

  async function uploadCover(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setError('Sélectionnez une image de 10 Mo maximum.')
      return
    }
    setBusy(true)
    setError('')
    const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9.-]+/g, '-')
    const path = `${Date.now()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from('editorial-media').upload(path, file, { upsert: false })
    if (uploadError) {
      setBusy(false)
      setError(`Téléversement impossible. ${uploadError.message}`)
      return
    }
    const { data } = supabase.storage.from('editorial-media').getPublicUrl(path)
    setForm((current) => ({ ...current, cover: data.publicUrl }))
    setBusy(false)
  }

  return (
    <section className="admin-editor">
      <button className="admin-text-button" type="button" onClick={onCancel}>← {copy.back}</button>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">ÉDITION</span><h1>{entry ? copy.edit : copy.create}</h1></div></div>
      <div className="admin-form-grid">
        <label>{copy.type}
          <select value={form.type} onChange={(event) => update('type', event.target.value)}>
            <option value="articles">{copy.articles}</option><option value="actualites">{copy.news}</option>
          </select>
        </label>
        <label>{copy.date}<input type="date" required value={form.date} onChange={(event) => update('date', event.target.value)} /></label>
        <label>Date et heure de publication<input type="datetime-local" value={form.publish_at} onChange={(event) => update('publish_at', event.target.value)} /><small>Laissez vide pour publier immédiatement.</small></label>
        <label className="admin-field-wide">{copy.titleField}<input required maxLength={180} value={form.title} onChange={(event) => update('title', event.target.value)} /></label>
        <label className="admin-field-wide">Titre (anglais)<input maxLength={180} value={form.title_en} onChange={(event) => update('title_en', event.target.value)} /></label>
        <label className="admin-field-wide">{copy.slug}<input required maxLength={180} value={form.slug} onChange={(event) => update('slug', event.target.value)} /></label>
        <label className="admin-field-wide">{copy.description}<textarea required maxLength={360} rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
        <label className="admin-field-wide">Résumé (anglais)<textarea maxLength={360} rows="3" value={form.description_en} onChange={(event) => update('description_en', event.target.value)} /></label>
        <label>{copy.category}<input value={form.category} onChange={(event) => update('category', event.target.value)} /></label>
        <label>{copy.tags}<input value={form.tags} onChange={(event) => update('tags', event.target.value)} /></label>
        <label className="admin-field-wide">{copy.cover}<input value={form.cover} onChange={(event) => update('cover', event.target.value)} /></label>
        <label className="admin-field-wide admin-upload">{copy.upload}<input type="file" accept="image/*" onChange={uploadCover} disabled={busy} />{copy.mediaHint}</label>
        <label className="admin-field-wide">{copy.body}<textarea required rows="16" value={form.body} onChange={(event) => update('body', event.target.value)} /></label>
        <label className="admin-field-wide">Contenu (Markdown, anglais)<textarea rows="12" value={form.body_en} onChange={(event) => update('body_en', event.target.value)} /></label>
      </div>
      <button className="admin-text-button" type="button" onClick={() => setPreview((current) => !current)}>{preview ? 'Masquer l’aperçu' : 'Aperçu du contenu (FR)'}</button>
      {preview && <article className="editorial-body admin-markdown-preview" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(form.body || '', { async: false })) }} />}
      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-success" role="status">{notice}</p>}
      <div className="admin-form-actions">
        <button className="admin-secondary-button" type="button" onClick={() => save('draft')} disabled={busy}>{copy.draft}</button>
        <button className="admin-primary-button" type="button" onClick={() => save('published')} disabled={busy}>{busy ? copy.loading : copy.publish}</button>
      </div>
    </section>
  )
}

export default function Administration() {
  const [navOpen, setNavOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [authorized, setAuthorized] = useState(false)
  const [checking, setChecking] = useState(true)
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [entries, setEntries] = useState([])
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [section, setSection] = useState('overview')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const checkUser = useCallback(async (nextUser) => {
    setUser(nextUser)
    if (!nextUser) {
      setAuthorized(false)
      setChecking(false)
      return
    }
    setChecking(true)
    const { data, error: accessError } = await supabase.from('admin_users').select('user_id').eq('user_id', nextUser.id).maybeSingle()
    setAuthorized(Boolean(data) && !accessError)
    setError(accessError ? copy.accessDenied : '')
    setChecking(false)
  }, [])

  const loadEntries = useCallback(async () => {
    const { data, error: loadError } = await supabase.from('editorial_entries').select('*').order('updated_at', { ascending: false })
    if (loadError) {
      setError(loadError.message)
      return
    }
    setEntries(data)
    setError('')
  }, [])

  useEffect(() => {
    let active = true
    let authCheckTimer
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) setError(sessionError.message)
      checkUser(data.session?.user ?? null)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (active) {
        if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
        window.clearTimeout(authCheckTimer)
        authCheckTimer = window.setTimeout(() => {
          if (active) checkUser(session?.user ?? null)
        }, 0)
      }
    })
    return () => {
      active = false
      window.clearTimeout(authCheckTimer)
      listener.subscription.unsubscribe()
    }
  }, [checkUser])

  useEffect(() => {
    if (authorized) loadEntries()
  }, [authorized, loadEntries])

  const visibleEntries = useMemo(() => entries.filter((entry) => (
    (activeFilter === 'all' || entry.type === activeFilter || entry.status === activeFilter) &&
    `${entry.title} ${entry.slug} ${entry.description}`.toLowerCase().includes(search.trim().toLowerCase())
  )), [activeFilter, entries, search])
  const pageSize = 10
  const pagedEntries = visibleEntries.slice(page * pageSize, (page + 1) * pageSize)
  const publishedCount = entries.filter((entry) => entry.status === 'published').length
  const draftCount = entries.length - publishedCount

  useEffect(() => {
    if (!authorized) return undefined
    let timer
    const expireSession = async () => {
      setError('Votre session administrateur a expiré après 30 minutes d’inactivité.')
      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
      if (signOutError) setError(`Impossible de fermer la session : ${signOutError.message}`)
    }
    const resetTimer = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(expireSession, 30 * 60 * 1000)
    }
    const activityEvents = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    activityEvents.forEach((event) => window.addEventListener(event, resetTimer, { passive: true }))
    resetTimer()
    return () => {
      window.clearTimeout(timer)
      activityEvents.forEach((event) => window.removeEventListener(event, resetTimer))
    }
  }, [authorized])

  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
  }

  if (!isSupabaseConfigured) {
    return <main className="admin-config-screen"><section className="admin-login-card admin-config-card"><h1>{copy.title}</h1><p className="admin-error">{copy.configError}</p><Link className="admin-text-button" to="/">← Portfolio</Link></section></main>
  }
  if (checking) return <main className="admin-login-loading"><p role="status">{copy.loading}</p></main>
  if (!user || !authorized) {
    return (
      <>
        <AdminSignIn onSignedIn={checkUser} recovery={passwordRecovery} onPasswordUpdated={() => setPasswordRecovery(false)} />
        {user && !authorized && <p className="admin-access-error" role="alert">{error || copy.accessDenied}<button className="admin-text-button" type="button" onClick={signOut}>{copy.signOut}</button></p>}
      </>
    )
  }

  async function removeEntry(entry) {
    if (!window.confirm(copy.deleteConfirm)) return
    const { error: deleteError } = await supabase.from('editorial_entries').delete().eq('id', entry.id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setEntries((current) => current.filter((item) => item.id !== entry.id))
  }

  function saveEntry(saved) {
    setEntries((current) => {
      const exists = current.some((entry) => entry.id === saved.id)
      return exists ? current.map((entry) => entry.id === saved.id ? saved : entry) : [saved, ...current]
    })
    setEditing(null)
    setSection('entries')
    setPage(0)
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <Link
            className="admin-brand"
            to="/ae9"
            onClick={() => {
              setSection('overview')
              setEditing(null)
              setPage(0)
              setNavOpen(false)
            }}
          >
            <img src={asset('images/vka-badge.svg')} alt="" aria-hidden="true" width="40" height="40" />
            <strong>Portfolio<br />Administration</strong>
          </Link>
          <button
            className="tool-btn nav-toggle admin-nav-toggle"
            type="button"
            aria-expanded={navOpen}
            aria-controls="admin-navigation"
            aria-label={navOpen ? 'Fermer le menu d’administration' : 'Ouvrir le menu d’administration'}
            title={navOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setNavOpen((open) => !open)}
          >
            {navOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
        <div id="admin-navigation" className={`admin-navigation-panel ${navOpen ? 'is-open' : ''}`}>
          <nav aria-label="Administration">
            {[
              ['overview', copy.overview, FaTh],
              ['entries', copy.entries, FaRegFileAlt],
              ['projects', copy.projects, FaGem],
              ['messages', copy.messages, FaRegEnvelope],
              ['media', copy.media, FaImages],
              ['activity', copy.activity, FaHistory],
              ['visits', copy.visits, FaChartBar],
              ['settings', copy.settings, FaCog],
            ].map(([key, label, Icon]) => (
              <button key={key} type="button" className={section === key ? 'is-active' : ''} aria-current={section === key ? 'page' : undefined} onClick={() => { setNavOpen(false); setSection(key); setEditing(null); setPage(0) }}>
                <Icon className="admin-nav-icon" aria-hidden="true" /> <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-bottom"><Link to="/"><FaExternalLinkAlt aria-hidden="true" /> {copy.visitSite}</Link><button type="button" onClick={signOut}><FaSignOutAlt aria-hidden="true" /> {copy.signOut}</button></div>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar"><span>Espace de gestion</span><span className="admin-user-pill">{user.email}</span></header>
        <div className="admin-content">
          {editing ? <EntryEditor entry={editing.id ? editing : null} onCancel={() => setEditing(null)} onSaved={saveEntry} /> : (
            <>
              {section === 'overview' && (
                <>
                  <div className="admin-page-heading"><div><span className="admin-eyebrow">TABLEAU DE BORD</span><h1>{copy.title}</h1><p>{copy.subtitle}</p></div><button className="admin-primary-button" onClick={() => setEditing({})}>＋ {copy.create}</button></div>
                  <div className="admin-stat-grid">
                    <article><span>{copy.totalCount}</span><strong>{entries.length}</strong><small>Actualités et articles</small></article>
                    <article><span>{copy.publishedCount}</span><strong>{publishedCount}</strong><small>Visibles sur le site</small></article>
                    <article><span>{copy.draftsCount}</span><strong>{draftCount}</strong><small>En cours de rédaction</small></article>
                  </div>
                  <section className="admin-list-panel"><div className="admin-panel-heading"><h2>{copy.recent}</h2><button className="admin-text-button" onClick={() => setSection('entries')}>Tout voir →</button></div>{renderEntryRows(entries.slice(0, 5), (entry) => setEditing(entry), removeEntry)}</section>
                </>
              )}
              {section === 'entries' && (
                <>
                  <div className="admin-page-heading"><div><span className="admin-eyebrow">CONTENU</span><h1>{copy.entries}</h1><p>Créez, modifiez et publiez vos articles et actualités.</p></div><button className="admin-primary-button" onClick={() => setEditing({})}>＋ {copy.create}</button></div>
                  <label className="admin-search"><span className="sr-only">{copy.search}</span><input type="search" placeholder={copy.search} value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} /></label>
                  <div className="admin-filters">{[['all', copy.all], ['articles', copy.articles], ['actualites', copy.news], ['published', copy.published], ['draft', copy.draft]].map(([key, label]) => <button key={key} className={activeFilter === key ? 'is-active' : ''} onClick={() => { setActiveFilter(key); setPage(0) }}>{label}</button>)}</div>
                  <section className="admin-list-panel">{renderEntryRows(pagedEntries, (entry) => setEditing(entry), removeEntry)}</section>
                  <div className="admin-pagination"><button className="admin-secondary-button" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>{copy.previous}</button><span>Page {page + 1} sur {Math.max(1, Math.ceil(visibleEntries.length / pageSize))}</span><button className="admin-secondary-button" disabled={(page + 1) * pageSize >= visibleEntries.length} onClick={() => setPage((current) => current + 1)}>{copy.next}</button></div>
                </>
              )}
              {section === 'projects' && <ProjectManager />}
              {section === 'messages' && <MessagesInbox />}
              {section === 'media' && <MediaLibrary />}
              {section === 'settings' && <SiteSettingsEditor />}
              {section === 'activity' && <ActivityLog />}
              {section === 'visits' && <AnalyticsDashboard />}
              {error && <p className="admin-error admin-notice" role="alert">{error}</p>}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function renderEntryRows(entries, onEdit, onDelete) {
  if (!entries.length) return <p className="admin-empty">{copy.empty}</p>
  return <div className="admin-entry-list">{entries.map((entry) => (
    <article className="admin-entry-row" key={entry.id}>
      <span className={`admin-entry-icon ${entry.type}`}>{entry.type === 'articles' ? 'A' : 'N'}</span>
      <div className="admin-entry-details"><strong>{entry.title}</strong><span>/{entry.type}/{entry.slug} · {formatDate(entry.date)}</span></div>
      <span className={`admin-status ${entry.status}`}>{entry.status === 'published' ? copy.published : copy.draft}</span>
      <button className="admin-text-button" onClick={() => onEdit(entry)}>{copy.edit}</button>
      <button className="admin-delete-button" aria-label={`${copy.delete} : ${entry.title}`} onClick={() => onDelete(entry)}>×</button>
    </article>
  ))}</div>
}

function MediaLibrary() {
  const [files, setFiles] = useState([])
  const [altTexts, setAltTexts] = useState({})
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [savingPath, setSavingPath] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const pageSize = 24

  const loadFiles = useCallback(async () => {
    const { data, error: listError } = await supabase.storage.from('editorial-media').list('', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
    if (listError) {
      setError(listError.message)
      return
    }
    setFiles(data || [])
    const names = (data || []).map((file) => file.name)
    if (!names.length) {
      setAltTexts({})
      setError('')
      return
    }
    const { data: metadata, error: metadataError } = await supabase.from('media_meta').select('object_path, alt_text').in('object_path', names)
    if (metadataError) {
      setError(`Métadonnées indisponibles. Appliquez la migration de gestion du site. ${metadataError.message}`)
      return
    }
    setAltTexts(Object.fromEntries((metadata || []).map((item) => [item.object_path, item.alt_text])))
    setError('')
  }, [])

  useEffect(() => { loadFiles() }, [loadFiles])

  async function upload(event) {
    const selected = Array.from(event.target.files || [])
    if (!selected.length) return
    setBusy(true)
    setError('')
    for (const file of selected) {
      if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
        setError(`${file.name} n’est pas une image valide de 10 Mo maximum.`)
        continue
      }
      const name = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9.-]+/g, '-')
      const { error: uploadError } = await supabase.storage.from('editorial-media').upload(`${Date.now()}-${name}`, file)
      if (uploadError) setError(uploadError.message)
    }
    await loadFiles()
    setBusy(false)
    event.target.value = ''
  }

  async function saveAltText(name) {
    setSavingPath(name)
    setError('')
    const { error: saveError } = await supabase.from('media_meta').upsert({
      object_path: name,
      alt_text: (altTexts[name] || '').trim(),
    }, { onConflict: 'object_path' })
    setSavingPath('')
    if (saveError) {
      setError(saveError.message)
      return
    }
    setCopied(`Texte alternatif enregistré pour ${name}`)
  }

  async function removeFile(name) {
    if (!window.confirm(`Supprimer ${name} ?`)) return
    const { error: deleteError } = await supabase.storage.from('editorial-media').remove([name])
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    const { error: metadataError } = await supabase.from('media_meta').delete().eq('object_path', name)
    if (metadataError) setError(`Le fichier est supprimé, mais ses métadonnées n’ont pas pu l’être : ${metadataError.message}`)
    setFiles((current) => current.filter((file) => file.name !== name))
    setAltTexts((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const visibleFiles = files.filter((file) => file.name.toLowerCase().includes(search.trim().toLowerCase()))
  const pagedFiles = visibleFiles.slice(page * pageSize, (page + 1) * pageSize)

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">FICHIERS</span><h1>{copy.media}</h1><p>{copy.mediaHint} Les images sont limitées à 10 Mo.</p></div><label className="admin-primary-button admin-file-button">{busy ? copy.loading : copy.upload}<input type="file" accept="image/*" multiple disabled={busy} onChange={upload} /></label></div>
      <label className="admin-search"><span className="sr-only">Rechercher un média</span><input type="search" placeholder="Rechercher un fichier…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {copied && <p className="admin-success" role="status">{copied}</p>}
      {pagedFiles.length ? <div className="admin-media-grid">{pagedFiles.map((file) => {
        const { data } = supabase.storage.from('editorial-media').getPublicUrl(file.name)
        return <article className="admin-media-card" key={file.id}>
          <img src={data.publicUrl} alt={altTexts[file.name] || file.name} loading="lazy" />
          <div className="admin-media-card-details">
            <strong title={file.name}>{file.name}</strong>
            <small>{file.metadata?.size ? `${(file.metadata.size / 1024).toFixed(0)} Ko` : ''}</small>
            <label>Texte alternatif<input maxLength={250} value={altTexts[file.name] || ''} onChange={(event) => setAltTexts((current) => ({ ...current, [file.name]: event.target.value }))} /></label>
            <button className="admin-text-button" disabled={savingPath === file.name} onClick={() => saveAltText(file.name)}>{savingPath === file.name ? copy.loading : 'Enregistrer le texte alternatif'}</button>
            <button className="admin-text-button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(data.publicUrl)
                setCopied(`URL copiée : ${data.publicUrl}`)
              } catch (clipboardError) {
                setError(`Copie impossible : ${clipboardError.message}`)
              }
            }}>Copier l’URL</button>
            <button className="admin-delete-button" aria-label={`Supprimer ${file.name}`} onClick={() => removeFile(file.name)}>Supprimer</button>
          </div>
        </article>
      })}</div> : <p className="admin-empty">{busy ? copy.loading : 'Aucun média pour le moment.'}</p>}
      <div className="admin-pagination"><button className="admin-secondary-button" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>{copy.previous}</button><span>Page {page + 1} sur {Math.max(1, Math.ceil(visibleFiles.length / pageSize))}</span><button className="admin-secondary-button" disabled={(page + 1) * pageSize >= visibleFiles.length} onClick={() => setPage((current) => current + 1)}>{copy.next}</button></div>
    </section>
  )
}
