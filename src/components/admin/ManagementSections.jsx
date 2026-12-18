import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'
import { buildDailyVisitSeries } from '../../services/siteVisits'
import { buildLegacyProjectRecords } from '../../services/projects'
import { useSettings } from '../../context/SettingsContext'

const busyLabel = 'Chargement…'

function readError(error) {
  return error?.message || 'Une erreur est survenue. Réessayez.'
}

function validHttpsUrl(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

function toProjectForm(project = null) {
  return {
    id: project?.id || '',
    originalId: project?.id || '',
    kind: project?.kind || 'web',
    title_fr: project?.title_fr || '',
    title_en: project?.title_en || '',
    description_fr: project?.description_fr || '',
    description_en: project?.description_en || '',
    alt_fr: project?.alt_fr || '',
    alt_en: project?.alt_en || '',
    status: project?.status || 'done',
    category: project?.category || '',
    image: project?.image || '',
    width: project?.width || 1200,
    height: project?.height || 675,
    process: project?.process || '',
    process_en: project?.process_en || '',
    material: project?.material || '',
    material_en: project?.material_en || '',
    tech: (project?.tech || []).join(', '),
    gallery: (project?.gallery || []).join('\n'),
    challenge_fr: project?.details_fr?.challenge || '',
    result_fr: project?.details_fr?.result || '',
    challenge_en: project?.details_en?.challenge || '',
    result_en: project?.details_en?.result || '',
    route: project?.links?.route || '',
    demo: project?.links?.demo || '',
    github: project?.links?.github || '',
    related: Array.isArray(project?.details_fr?.related) ? project.details_fr.related.join(', ') : '',
    sort_order: project?.sort_order ?? 0,
    published: project?.published ?? false,
  }
}

export function SiteSettingsEditor() {
  const { t } = useSettings()
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    supabase.from('site_settings').select('*').eq('id', true).maybeSingle().then(({ data, error: loadError }) => {
      if (!active) return
      if (loadError) {
        setError(readError(loadError))
        setForm({
          availability: true,
          email: '',
          phone: '',
          whatsapp: '',
          location: '',
          cv_path: '',
          socials: { linkedin: '', github: '', facebook: '' },
        })
        return
      }
      setForm({
        availability: data?.availability ?? true,
        email: data?.email || '',
        phone: data?.phone || '',
        whatsapp: data?.whatsapp || '',
        location: data?.location || '',
        cv_path: data?.cv_path || '',
        socials: {
          linkedin: data?.socials?.linkedin || '',
          github: data?.socials?.github || '',
          facebook: data?.socials?.facebook || '',
        },
      })
    })
    return () => { active = false }
  }, [])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function updateSocial(field, value) {
    setForm((current) => ({ ...current, socials: { ...current.socials, [field]: value } }))
  }

  async function uploadCv(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf' || file.size > 10 * 1024 * 1024) {
      setError('Choisissez un fichier PDF de 10 Mo maximum.')
      event.target.value = ''
      return
    }
    setBusy(true)
    setError('')
    const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9.-]+/g, '-')
    const path = `cv/${Date.now()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from('documents').upload(path, file)
    if (uploadError) {
      setError(readError(uploadError))
      setBusy(false)
      return
    }
    const { data } = supabase.storage.from('documents').getPublicUrl(path)
    update('cv_path', data.publicUrl)
    setBusy(false)
  }

  async function save(event) {
    event.preventDefault()
    if (![form.whatsapp, form.cv_path, ...Object.values(form.socials)].every(validHttpsUrl)) {
      setError('Tous les liens publics doivent utiliser HTTPS.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    const { error: saveError } = await supabase.from('site_settings').upsert({
      id: true,
      availability: form.availability,
      email: form.email.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim(),
      location: form.location.trim(),
      cv_path: form.cv_path.trim(),
      socials: form.socials,
    }, { onConflict: 'id' })
    setBusy(false)
    if (saveError) {
      setError(readError(saveError))
      return
    }
    window.dispatchEvent(new CustomEvent('site-settings-updated', {
      detail: {
        availability: form.availability,
        email: form.email.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        location: form.location.trim(),
        cv_path: form.cv_path.trim(),
        socials: form.socials,
      },
    }))
    setNotice('Paramètres enregistrés.')
  }

  if (!form) return <p role="status">{busyLabel}</p>

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">SITE PUBLIC</span><h1>Paramètres du site</h1><p>Coordonnées, disponibilité, CV et réseaux sociaux.</p></div></div>
      <form className="admin-form-grid admin-management-form" onSubmit={save}>
        <label className="admin-field-wide admin-check-field"><input type="checkbox" checked={form.availability} onChange={(event) => update('availability', event.target.checked)} /> Afficher le badge « Disponible »</label>
        <label>E-mail public<input type="email" maxLength={254} value={form.email} onChange={(event) => update('email', event.target.value)} /></label>
        <label>{t.contact.phone}<input type="tel" maxLength={32} pattern="\+?[0-9][0-9\s().-]{5,28}" value={form.phone} onChange={(event) => update('phone', event.target.value)} /></label>
        <label>Lien WhatsApp<input type="url" maxLength={500} placeholder="https://wa.me/…" value={form.whatsapp} onChange={(event) => update('whatsapp', event.target.value)} /></label>
        <label>Localisation<input maxLength={120} value={form.location} onChange={(event) => update('location', event.target.value)} /></label>
        <label className="admin-field-wide">Lien du CV (PDF)<input type="url" maxLength={1000} value={form.cv_path} onChange={(event) => update('cv_path', event.target.value)} /></label>
        <label className="admin-field-wide admin-upload">Téléverser un CV (PDF, max. 10 Mo)<input type="file" accept="application/pdf,.pdf" onChange={uploadCv} disabled={busy} /></label>
        {Object.entries({ linkedin: 'LinkedIn', github: 'GitHub', facebook: 'Facebook' }).map(([key, label]) => (
          <label key={key}>{label}<input type="url" maxLength={500} value={form.socials[key]} onChange={(event) => updateSocial(key, event.target.value)} /></label>
        ))}
        {error && <p className="admin-error admin-field-wide" role="alert">{error}</p>}
        {notice && <p className="admin-success admin-field-wide" role="status">{notice}</p>}
        <div className="admin-form-actions admin-field-wide"><button className="admin-primary-button" disabled={busy}>{busy ? busyLabel : 'Enregistrer les paramètres'}</button></div>
      </form>
    </section>
  )
}

export function ProjectManager() {
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadProjects = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      const { data, error: loadError } = await supabase.from('projects').select('*').order('sort_order').order('id')
      if (loadError) throw loadError
      if (data?.length) {
        setProjects(data)
        return
      }

      const legacyProjects = buildLegacyProjectRecords()
      const { error: seedError } = await supabase
        .from('projects')
        .upsert(legacyProjects, { onConflict: 'id', ignoreDuplicates: true })
      if (seedError) throw seedError
      const { data: seededProjects, error: reloadError } = await supabase.from('projects').select('*').order('sort_order').order('id')
      if (reloadError) throw reloadError
      setProjects(seededProjects || [])
      setNotice('Les projets déjà présents dans le portfolio ont été ajoutés à Supabase.')
    } catch (loadError) {
      setError(readError(loadError))
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => { loadProjects() }, [loadProjects])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function uploadImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setError('Choisissez une image de 10 Mo maximum.')
      event.target.value = ''
      return
    }
    setBusy(true)
    setError('')
    const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9.-]+/g, '-')
    const path = `${Date.now()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from('editorial-media').upload(path, file)
    if (uploadError) {
      setError(readError(uploadError))
      setBusy(false)
      return
    }
    const { data } = supabase.storage.from('editorial-media').getPublicUrl(path)
    update('image', data.publicUrl)
    setBusy(false)
  }

  async function save(event) {
    event.preventDefault()
    const externalLinks = [form.demo, form.github]
    if (!externalLinks.every(validHttpsUrl) || (form.route && (!form.route.startsWith('/') || form.route.startsWith('//')))) {
      setError('Les liens externes doivent être en HTTPS et le lien interne doit commencer par un seul « / ».')
      return
    }
    const width = Number(form.width)
    const height = Number(form.height)
    if (![width, height].every((dimension) => Number.isInteger(dimension) && dimension >= 1 && dimension <= 10000)) {
      setError('Les dimensions de l’image doivent être des nombres entiers entre 1 et 10 000.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    const id = form.originalId && form.id === form.originalId
      ? form.originalId
      : form.id.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const related = form.related.split(',').map((value) => value.trim()).filter(Boolean)
    const payload = {
      id,
      kind: form.kind,
      title_fr: form.title_fr.trim(),
      title_en: form.title_en.trim(),
      description_fr: form.description_fr.trim(),
      description_en: form.description_en.trim(),
      alt_fr: form.alt_fr.trim(),
      alt_en: form.alt_en.trim(),
      status: form.status,
      category: form.category.trim(),
      image: form.image.trim(),
      width,
      height,
      process: form.process.trim(),
      process_fr: form.process.trim(),
      process_en: form.process_en.trim(),
      material: form.material.trim(),
      material_fr: form.material.trim(),
      material_en: form.material_en.trim(),
      tech: form.tech.split(',').map((value) => value.trim()).filter(Boolean),
      gallery: form.gallery.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      details_fr: { challenge: form.challenge_fr.trim(), result: form.result_fr.trim(), related },
      details_en: { challenge: form.challenge_en.trim(), result: form.result_en.trim(), related },
      links: { route: form.route.trim(), demo: form.demo.trim(), github: form.github.trim() },
      sort_order: Number(form.sort_order) || 0,
      published: form.published,
    }
    const query = form.originalId
      ? supabase.from('projects').update(payload).eq('id', form.originalId)
      : supabase.from('projects').insert(payload)
    const { error: saveError } = await query
    setBusy(false)
    if (saveError) {
      setError(readError(saveError))
      return
    }
    setForm(null)
    setNotice('Projet enregistré.')
    await loadProjects()
  }

  async function remove(project) {
    if (!window.confirm(`Supprimer définitivement « ${project.title_fr} » ?`)) return
    const { error: deleteError } = await supabase.from('projects').delete().eq('id', project.id)
    if (deleteError) {
      setError(readError(deleteError))
      return
    }
    setProjects((current) => current.filter((entry) => entry.id !== project.id))
  }

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">PORTFOLIO</span><h1>Projets</h1><p>Gérez les projets bilingues visibles dans le portfolio.</p></div><button className="admin-primary-button" onClick={() => { setNotice(''); setForm(toProjectForm()) }}>＋ Nouveau projet</button></div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-success" role="status">{notice}</p>}
      {form ? (
        <form className="admin-form-grid admin-management-form" onSubmit={save}>
          <label>Identifiant URL<input required maxLength={120} value={form.id} onChange={(event) => update('id', event.target.value)} /></label>
          <label>Type<select value={form.kind} onChange={(event) => update('kind', event.target.value)}><option value="physical">Projet physique</option><option value="web">Projet web</option></select></label>
          <label>Titre (FR)<input required maxLength={180} value={form.title_fr} onChange={(event) => update('title_fr', event.target.value)} /></label>
          <label>Titre (EN)<input maxLength={180} value={form.title_en} onChange={(event) => update('title_en', event.target.value)} /></label>
          <label className="admin-field-wide">Description (FR)<textarea maxLength={1000} rows="3" value={form.description_fr} onChange={(event) => update('description_fr', event.target.value)} /></label>
          <label className="admin-field-wide">Description (EN)<textarea maxLength={1000} rows="3" value={form.description_en} onChange={(event) => update('description_en', event.target.value)} /></label>
          <label>Texte alternatif (FR)<input maxLength={250} value={form.alt_fr} onChange={(event) => update('alt_fr', event.target.value)} /></label>
          <label>Texte alternatif (EN)<input maxLength={250} value={form.alt_en} onChange={(event) => update('alt_en', event.target.value)} /></label>
          <label>État<select value={form.status} onChange={(event) => update('status', event.target.value)}><option value="done">Terminé</option><option value="in_progress">En cours</option></select></label>
          <label>Catégorie<input maxLength={120} value={form.category} onChange={(event) => update('category', event.target.value)} /></label>
          <label className="admin-field-wide">Image principale (URL ou chemin)<input maxLength={1000} value={form.image} onChange={(event) => update('image', event.target.value)} /></label>
          <label>Largeur de l’image<input type="number" min="1" max="10000" step="1" required value={form.width} onChange={(event) => update('width', event.target.value)} /></label>
          <label>Hauteur de l’image<input type="number" min="1" max="10000" step="1" required value={form.height} onChange={(event) => update('height', event.target.value)} /></label>
          <label className="admin-field-wide admin-upload">Téléverser une image (max. 10 Mo)<input type="file" accept="image/*" onChange={uploadImage} disabled={busy} /></label>
          <label className="admin-field-wide">Galerie (une URL par ligne)<textarea rows="3" value={form.gallery} onChange={(event) => update('gallery', event.target.value)} /></label>
          <label>Processus (FR)<input maxLength={250} value={form.process} onChange={(event) => update('process', event.target.value)} /></label>
          <label>Process (EN)<input maxLength={250} value={form.process_en} onChange={(event) => update('process_en', event.target.value)} /></label>
          <label>Matériaux (FR)<input maxLength={250} value={form.material} onChange={(event) => update('material', event.target.value)} /></label>
          <label>Materials (EN)<input maxLength={250} value={form.material_en} onChange={(event) => update('material_en', event.target.value)} /></label>
          <label className="admin-field-wide">Technologies (séparées par des virgules)<input value={form.tech} onChange={(event) => update('tech', event.target.value)} /></label>
          <label>Défi (FR)<textarea rows="3" value={form.challenge_fr} onChange={(event) => update('challenge_fr', event.target.value)} /></label>
          <label>Résultat (FR)<textarea rows="3" value={form.result_fr} onChange={(event) => update('result_fr', event.target.value)} /></label>
          <label>Défi (EN)<textarea rows="3" value={form.challenge_en} onChange={(event) => update('challenge_en', event.target.value)} /></label>
          <label>Résultat (EN)<textarea rows="3" value={form.result_en} onChange={(event) => update('result_en', event.target.value)} /></label>
          <label className="admin-field-wide">Projets liés (identifiants séparés par des virgules)<input value={form.related} onChange={(event) => update('related', event.target.value)} /></label>
          <label>Lien interne<input maxLength={500} value={form.route} onChange={(event) => update('route', event.target.value)} /></label>
          <label>Démo externe<input type="url" maxLength={500} value={form.demo} onChange={(event) => update('demo', event.target.value)} /></label>
          <label>GitHub<input type="url" maxLength={500} value={form.github} onChange={(event) => update('github', event.target.value)} /></label>
          <label>Ordre d’affichage<input type="number" value={form.sort_order} onChange={(event) => update('sort_order', event.target.value)} /></label>
          <label className="admin-field-wide admin-check-field"><input type="checkbox" checked={form.published} onChange={(event) => update('published', event.target.checked)} /> Publier ce projet</label>
          <div className="admin-form-actions admin-field-wide"><button type="button" className="admin-secondary-button" onClick={() => setForm(null)}>Annuler</button><button className="admin-primary-button" disabled={busy}>{busy ? busyLabel : 'Enregistrer le projet'}</button></div>
        </form>
      ) : (
        <div className="admin-list-panel">
          {busy && !projects.length && <p className="admin-empty" role="status">Chargement des projets…</p>}
          {!busy && !projects.length && !error && <p className="admin-empty">Aucun projet disponible.</p>}
          {projects.map((project) => (
            <article className="admin-entry-row" key={project.id}>
              <div className="admin-entry-details"><strong>{project.title_fr}</strong><span>/{project.id} · {project.kind === 'physical' ? 'Projet physique' : 'Projet web'}</span></div>
              <span className={`admin-status ${project.published ? 'published' : 'draft'}`}>{project.published ? 'Publié' : 'Brouillon'}</span>
              <button className="admin-text-button" onClick={() => { setNotice(''); setForm(toProjectForm(project)) }}>Modifier</button>
              <button className="admin-delete-button" aria-label={`Supprimer : ${project.title_fr}`} onClick={() => remove(project)}>×</button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export function MessagesInbox() {
  const [messages, setMessages] = useState([])
  const [page, setPage] = useState(0)
  const [filter, setFilter] = useState('all')
  const [count, setCount] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pageSize = 10

  const loadMessages = useCallback(async () => {
    setBusy(true)
    let query = supabase.from('contact_messages').select('*', { count: 'exact' }).order('created_at', { ascending: false })
    if (filter !== 'all') query = query.eq('status', filter)
    const { data, count: total, error: loadError } = await query.range(page * pageSize, (page + 1) * pageSize - 1)
    setBusy(false)
    if (loadError) {
      setError(readError(loadError))
      return
    }
    setMessages(data || [])
    setCount(total || 0)
    setError('')
  }, [filter, page])

  useEffect(() => { loadMessages() }, [loadMessages])

  async function updateStatus(message, status) {
    const { error: updateError } = await supabase.from('contact_messages').update({ status }).eq('id', message.id)
    if (updateError) {
      setError(readError(updateError))
      return
    }
    await loadMessages()
  }

  async function remove(message) {
    if (!window.confirm(`Supprimer le message de ${message.name} ?`)) return
    const { error: deleteError } = await supabase.from('contact_messages').delete().eq('id', message.id)
    if (deleteError) {
      setError(readError(deleteError))
      return
    }
    await loadMessages()
  }

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">CONTACT</span><h1>Messages</h1><p>Boîte de réception des formulaires du site.</p></div><span className="admin-count-pill">{count} message{count === 1 ? '' : 's'}</span></div>
      <div className="admin-filters">{[['all', 'Tous'], ['new', 'À traiter'], ['processed', 'Traités']].map(([value, label]) => <button key={value} className={filter === value ? 'is-active' : ''} onClick={() => { setFilter(value); setPage(0) }}>{label}</button>)}</div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-message-list">
        {busy && <p className="admin-empty" role="status">{busyLabel}</p>}
        {!busy && !messages.length && <p className="admin-empty">Aucun message dans cette vue.</p>}
        {messages.map((message) => (
          <article className="admin-message-card" key={message.id}>
            <header><div><h2>{message.subject}</h2><span>{message.name} · <a href={`mailto:${message.email}`}>{message.email}</a></span></div><time dateTime={message.created_at}>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(message.created_at))}</time></header>
            <p>{message.message}</p>
            <footer><span className={`admin-status ${message.status === 'new' ? 'draft' : 'published'}`}>{message.status === 'new' ? 'À traiter' : 'Traité'}</span><a className="admin-text-button" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>Répondre</a><button className="admin-text-button" onClick={() => updateStatus(message, message.status === 'new' ? 'processed' : 'new')}>{message.status === 'new' ? 'Marquer comme traité' : 'Rouvrir'}</button><button className="admin-delete-button" aria-label={`Supprimer le message de ${message.name}`} onClick={() => remove(message)}>×</button></footer>
          </article>
        ))}
      </div>
      <div className="admin-pagination"><button className="admin-secondary-button" disabled={page === 0 || busy} onClick={() => setPage((current) => current - 1)}>Précédent</button><span>Page {page + 1} sur {Math.max(1, Math.ceil(count / pageSize))}</span><button className="admin-secondary-button" disabled={(page + 1) * pageSize >= count || busy} onClick={() => setPage((current) => current + 1)}>Suivant</button></div>
    </section>
  )
}

export function ActivityLog() {
  const { t, lang } = useSettings()
  const [activities, setActivities] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    supabase.from('activity_log').select('id, action, target_type, target_id, details, created_at').order('created_at', { ascending: false }).limit(50)
      .then(({ data, error: loadError }) => {
        if (!active) return
        if (loadError) setError(readError(loadError))
        else setActivities(data || [])
      })
    return () => { active = false }
  }, [])

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">HISTORIQUE</span><h1>Activité récente</h1><p>Les 50 dernières actions sur les contenus, projets et messages.</p></div></div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-list-panel">
        {!activities.length && !error && <p className="admin-empty">Aucune activité enregistrée.</p>}
        {activities.map((item) => (
          <article className="admin-entry-row" key={item.id}>
            <span className="admin-entry-icon">{item.action === 'deleted' ? '−' : item.action === 'published' ? '↗' : '•'}</span>
            <div className="admin-entry-details"><strong>{item.action === 'login_lockout' ? t.adminActivity.loginLockoutLabel : item.details?.label || item.target_type}</strong><span>{item.action === 'login_lockout' ? t.adminActivity.loginLockoutAction : item.action} · {item.target_type}{item.target_id ? ` · ${item.target_id}` : ''}</span></div>
            <time>{new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.created_at))}</time>
          </article>
        ))}
      </div>
    </section>
  )
}

function formatVisitDate(date) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}

export function DailyVisits() {
  const [dailyVisits, setDailyVisits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadVisits = useCallback(async () => {
    setLoading(true)
    setError('')
    const firstDay = new Date()
    firstDay.setUTCHours(0, 0, 0, 0)
    firstDay.setUTCDate(firstDay.getUTCDate() - 29)

    try {
      const { data, error: loadError } = await supabase
        .from('site_visit_daily_counts')
        .select('visit_date, unique_visitors')
        .gte('visit_date', firstDay.toISOString().slice(0, 10))
        .order('visit_date', { ascending: true })

      if (loadError) throw loadError
      setDailyVisits(buildDailyVisitSeries(data || []))
    } catch (loadError) {
      setError(readError(loadError))
      setDailyVisits([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadVisits() }, [loadVisits])

  const totalVisitors = dailyVisits.reduce((total, day) => total + day.uniqueVisitors, 0)
  const todayVisitors = dailyVisits[dailyVisits.length - 1]?.uniqueVisitors || 0
  const maxVisitors = Math.max(1, ...dailyVisits.map(({ uniqueVisitors }) => uniqueVisitors))

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">AUDIENCE</span>
          <h1>Fréquentation quotidienne</h1>
          <p>Un navigateur ou appareil est compté une fois par jour. Une personne utilisant plusieurs appareils peut être comptée plusieurs fois.</p>
        </div>
        <button className="admin-secondary-button" type="button" onClick={loadVisits} disabled={loading}>
          {loading ? 'Actualisation…' : 'Actualiser'}
        </button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-stat-grid admin-visits-summary">
        <article><span>Appareils comptés aujourd’hui</span><strong>{loading || error ? '—' : todayVisitors.toLocaleString('fr-FR')}</strong><small>Depuis minuit UTC</small></article>
        <article><span>Visiteurs estimés · 30 jours</span><strong>{loading || error ? '—' : totalVisitors.toLocaleString('fr-FR')}</strong><small>Navigateurs uniques par jour</small></article>
      </div>
      <section className="admin-list-panel admin-visits-panel">
        <div className="admin-panel-heading"><h2>Les 30 derniers jours</h2></div>
        {loading && <p className="admin-empty" role="status">Chargement des fréquentations…</p>}
        {!loading && !error && (
          <ol className="admin-visit-list">
            {[...dailyVisits].reverse().map(({ date, uniqueVisitors }) => (
              <li className="admin-visit-row" key={date}>
                <time dateTime={date}>{formatVisitDate(date)}</time>
                <div className="admin-visit-bar" aria-hidden="true">
                  <span style={{ width: `${(uniqueVisitors / maxVisitors) * 100}%` }} />
                </div>
                <strong>{uniqueVisitors.toLocaleString('fr-FR')}</strong>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  )
}
