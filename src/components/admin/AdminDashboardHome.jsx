import { useEffect, useState } from 'react'
import {
  FaChartBar,
  FaCog,
  FaGem,
  FaHistory,
  FaImages,
  FaRegEnvelope,
} from 'react-icons/fa'
import { supabase } from '../../services/supabase'
import { getAnalyticsDateRange } from '../../services/visitAnalytics'

const quickLinks = [
  { key: 'projects', label: 'Projets', description: 'Mettre à jour les projets et leurs détails.', Icon: FaGem },
  { key: 'messages', label: 'Messages', description: 'Consulter les messages et demandes de devis.', Icon: FaRegEnvelope },
  { key: 'visits', label: 'Fréquentation', description: 'Suivre les visites et interactions du site.', Icon: FaChartBar },
  { key: 'media', label: 'Médiathèque', description: 'Gérer les images et fichiers du portfolio.', Icon: FaImages },
  { key: 'activity', label: 'Activité', description: 'Consulter l’historique des modifications.', Icon: FaHistory },
  { key: 'settings', label: 'Paramètres', description: 'Mettre à jour les coordonnées et la disponibilité.', Icon: FaCog },
]

function getErrorMessage(error) {
  return error?.message || 'Erreur inconnue.'
}

function getResultError(result) {
  return result.status === 'rejected' ? result.reason : result.value.error
}

function buildDailyTraffic(rows, start, end) {
  const visitsByDate = new Map(rows.map((row) => [row.visit_date, Number(row.unique_visitors) || 0]))
  const date = new Date(`${start}T00:00:00Z`)
  const endDate = new Date(`${end}T00:00:00Z`)
  const days = []

  while (date <= endDate) {
    const key = date.toISOString().slice(0, 10)
    days.push({
      date: key,
      label: new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' }).format(date).replace(/\.$/, ''),
      visitors: visitsByDate.get(key) || 0,
    })
    date.setUTCDate(date.getUTCDate() + 1)
  }

  return days
}

function formatMessageDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default function AdminDashboardHome({ title, subtitle, onNavigate }) {
  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [messagesError, setMessagesError] = useState('')
  const [trafficSummary, setTrafficSummary] = useState(null)
  const [dailyTraffic, setDailyTraffic] = useState([])
  const [trafficLoading, setTrafficLoading] = useState(true)
  const [summaryError, setSummaryError] = useState('')
  const [dailyTrafficError, setDailyTrafficError] = useState('')

  useEffect(() => {
    let active = true
    const range = getAnalyticsDateRange('7d')
    const requests = [
      supabase
        .from('contact_messages')
        .select('id, name, subject, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase.rpc('analytics_period_summary', { p_start: range.start, p_end: range.end }),
      supabase
        .from('analytics_daily')
        .select('visit_date, unique_visitors')
        .gte('visit_date', range.start)
        .lte('visit_date', range.end)
        .order('visit_date', { ascending: true }),
    ]

    Promise.allSettled(requests).then(([messageResult, summaryResult, dailyResult]) => {
      if (!active) return

      const messageError = getResultError(messageResult)
      if (messageError) setMessagesError(`Impossible de charger les messages : ${getErrorMessage(messageError)}`)
      else setMessages(messageResult.value.data || [])
      setMessagesLoading(false)

      const summaryLoadError = getResultError(summaryResult)
      if (summaryLoadError) setSummaryError(`Impossible de charger le bilan : ${getErrorMessage(summaryLoadError)}`)
      else setTrafficSummary(summaryResult.value.data?.[0] || { unique_visitors: 0, page_views: 0 })

      const dailyLoadError = getResultError(dailyResult)
      if (dailyLoadError) setDailyTrafficError(`Impossible de charger le détail quotidien : ${getErrorMessage(dailyLoadError)}`)
      else setDailyTraffic(buildDailyTraffic(dailyResult.value.data || [], range.start, range.end))
      setTrafficLoading(false)
    })

    return () => { active = false }
  }, [])

  const maxDailyVisitors = Math.max(1, ...dailyTraffic.map(({ visitors }) => visitors))

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TABLEAU DE BORD</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="admin-dashboard-panels">
        <section className="admin-dashboard-panel" aria-labelledby="dashboard-messages-title">
          <div className="admin-panel-heading">
            <h2 id="dashboard-messages-title">Derniers messages</h2>
            <button className="admin-text-button" type="button" onClick={() => onNavigate('messages')}>Tous les messages →</button>
          </div>
          {messagesError && <p className="admin-error" role="alert">{messagesError}</p>}
          {messagesLoading && <p className="admin-empty" role="status">Chargement des messages…</p>}
          {!messagesLoading && !messagesError && !messages.length && <p className="admin-empty">Aucun message reçu pour le moment.</p>}
          {!messagesLoading && messages.length > 0 && (
            <div className="admin-dashboard-message-list">
              {messages.map((message) => (
                <article className="admin-dashboard-message" key={message.id}>
                  <div className="admin-dashboard-message-copy">
                    <strong>{message.name || 'Visiteur'}</strong>
                    <span>{message.subject || 'Sans objet'}</span>
                  </div>
                  <time dateTime={message.created_at}>{formatMessageDate(message.created_at)}</time>
                  <span className={`admin-status ${message.status === 'new' ? 'draft' : 'published'}`}>
                    {message.status === 'new' ? 'À traiter' : 'Traité'}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="admin-dashboard-panel" aria-labelledby="dashboard-traffic-title">
          <div className="admin-panel-heading">
            <h2 id="dashboard-traffic-title">Fréquentation · 7 jours</h2>
            <button className="admin-text-button" type="button" onClick={() => onNavigate('visits')}>Détails →</button>
          </div>
          {trafficLoading && <p className="admin-empty" role="status">Chargement de la fréquentation…</p>}
          {!trafficLoading && (
            <>
              {summaryError && <p className="admin-error" role="alert">{summaryError}</p>}
              <div className="admin-dashboard-traffic-summary">
                <article>
                  <span>Visiteurs uniques</span>
                  <strong>{summaryError ? '—' : Number(trafficSummary?.unique_visitors || 0).toLocaleString('fr-FR')}</strong>
                </article>
                <article>
                  <span>Pages vues</span>
                  <strong>{summaryError ? '—' : Number(trafficSummary?.page_views || 0).toLocaleString('fr-FR')}</strong>
                </article>
              </div>
              {dailyTrafficError && <p className="admin-error" role="alert">{dailyTrafficError}</p>}
              {!dailyTrafficError && !dailyTraffic.some(({ visitors }) => visitors > 0) && (
                <p className="admin-empty">Aucune visite enregistrée cette semaine.</p>
              )}
              {!dailyTrafficError && dailyTraffic.some(({ visitors }) => visitors > 0) && (
                <ol className="admin-dashboard-traffic-chart" aria-label="Visiteurs uniques par jour">
                  {dailyTraffic.map((day) => (
                    <li
                      key={day.date}
                      aria-label={`${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${day.date}T00:00:00Z`))} : ${day.visitors} visiteurs`}
                    >
                      <div className="admin-dashboard-traffic-track" aria-hidden="true">
                        <span style={{ height: `${day.visitors ? Math.max(6, (day.visitors / maxDailyVisitors) * 100) : 0}%` }} />
                      </div>
                      <span className="admin-dashboard-traffic-day">{day.label}</span>
                      <span className="admin-dashboard-traffic-count">{day.visitors.toLocaleString('fr-FR')}</span>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </section>
      </div>

      <section className="admin-dashboard-grid" aria-label="Accès rapides">
        {quickLinks.map(({ key, label, description, Icon }) => (
          <button key={key} className="admin-dashboard-card" type="button" onClick={() => onNavigate(key)}>
            <span className="admin-dashboard-card-icon"><Icon aria-hidden="true" /></span>
            <span className="admin-dashboard-card-copy">
              <strong>{label}</strong>
              <span>{description}</span>
            </span>
            <span className="admin-dashboard-card-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </section>
    </>
  )
}
