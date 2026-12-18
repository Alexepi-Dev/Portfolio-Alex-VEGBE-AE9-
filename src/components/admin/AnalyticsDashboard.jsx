import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FaEnvelope, FaFileDownload, FaMousePointer, FaProjectDiagram, FaSyncAlt, FaWhatsapp } from 'react-icons/fa'
import { useSettings } from '../../context/SettingsContext'
import { supabase } from '../../services/supabase'
import { buildVisitsCsv, formatDuration, getAnalyticsDateRange, percentChange, sumBy } from '../../services/visitAnalytics'

const chartColors = ['var(--primary)', 'var(--secondary)', 'var(--orange)', '#64748b', '#a855f7', '#14b8a6']
const emptySummary = { unique_visitors: 0, page_views: 0, average_duration_seconds: 0, bounce_rate: 0 }
const QUERY_BATCH_SIZE = 1000
const AnalyticsChart = lazy(() => import('./AnalyticsChart'))

const copyByLanguage = {
  fr: {
    eyebrow: 'AUDIENCE',
    title: 'Fréquentation',
    description: 'Visiteurs estimés par session d’onglet. Aucun nom, e-mail ou adresse IP n’est enregistré.',
    refresh: 'Actualiser',
    refreshing: 'Actualisation…',
    export: 'Exporter CSV',
    exporting: 'Exportation…',
    exportError: 'Impossible d’exporter les visites.',
    loadError: 'Impossible de charger les statistiques.',
    sevenDays: '7 j',
    thirtyDays: '30 j',
    twelveMonths: '12 mois',
    custom: 'Personnalisé',
    start: 'Du',
    end: 'Au',
    apply: 'Appliquer',
    visitors: 'Visiteurs uniques',
    pageViews: 'Pages vues',
    averageDuration: 'Durée moyenne',
    bounceRate: 'Taux de rebond',
    vsPrevious: 'vs période précédente',
    noComparison: 'Comparaison indisponible',
    visitsChart: 'Visiteurs et pages vues',
    sources: 'Sources de trafic',
    topPages: 'Pages les plus vues',
    conversions: 'Conversions',
    contact: 'Clics contact',
    whatsapp: 'Clics WhatsApp',
    email: 'Clics e-mail',
    cv: 'Téléchargements CV',
    project: 'Clics projets',
    form: 'Formulaires envoyés',
    locations: 'Pays et villes',
    devices: 'Appareils',
    browsers: 'Navigateurs',
    live: 'En temps réel',
    lastFiveMinutes: 'Visiteurs sur les 5 dernières minutes',
    recent: '20 dernières visites',
    page: 'Page',
    source: 'Source',
    device: 'Appareil',
    location: 'Localisation',
    browser: 'Navigateur',
    duration: 'Durée',
    date: 'Date',
    noData: 'Aucune donnée pour cette période.',
    noRecent: 'Aucune visite enregistrée.',
    direct: 'Direct',
    linkedin: 'LinkedIn',
    whatsappSource: 'WhatsApp',
    google: 'Google',
    other: 'Autre',
    mobile: 'Mobile',
    desktop: 'Ordinateur',
    tablet: 'Tablette',
    uniqueVisitors: 'Visiteurs uniques',
    views: 'Pages vues',
  },
  en: {
    eyebrow: 'AUDIENCE',
    title: 'Traffic',
    description: 'Estimated visitors per browser tab session. No name, email, or IP address is stored.',
    refresh: 'Refresh',
    refreshing: 'Refreshing…',
    export: 'Export CSV',
    exporting: 'Exporting…',
    exportError: 'Unable to export visits.',
    loadError: 'Unable to load analytics.',
    sevenDays: '7 days',
    thirtyDays: '30 days',
    twelveMonths: '12 months',
    custom: 'Custom',
    start: 'From',
    end: 'To',
    apply: 'Apply',
    visitors: 'Unique visitors',
    pageViews: 'Page views',
    averageDuration: 'Average duration',
    bounceRate: 'Bounce rate',
    vsPrevious: 'vs previous period',
    noComparison: 'Comparison unavailable',
    visitsChart: 'Visitors and page views',
    sources: 'Traffic sources',
    topPages: 'Top pages',
    conversions: 'Conversions',
    contact: 'Contact clicks',
    whatsapp: 'WhatsApp clicks',
    email: 'Email clicks',
    cv: 'CV downloads',
    project: 'Project clicks',
    form: 'Form submissions',
    locations: 'Countries and cities',
    devices: 'Devices',
    browsers: 'Browsers',
    live: 'Real time',
    lastFiveMinutes: 'Visitors in the last 5 minutes',
    recent: '20 latest visits',
    page: 'Page',
    source: 'Source',
    device: 'Device',
    location: 'Location',
    browser: 'Browser',
    duration: 'Duration',
    date: 'Date',
    noData: 'No data for this period.',
    noRecent: 'No visits recorded.',
    direct: 'Direct',
    linkedin: 'LinkedIn',
    whatsappSource: 'WhatsApp',
    google: 'Google',
    other: 'Other',
    mobile: 'Mobile',
    desktop: 'Desktop',
    tablet: 'Tablet',
    uniqueVisitors: 'Unique visitors',
    views: 'Page views',
  },
}

function assertQuery(result) {
  if (result.error) throw result.error
  return result.data || []
}

async function fetchAllPages(buildQuery) {
  const rows = []
  for (let offset = 0; ; offset += QUERY_BATCH_SIZE) {
    const { data, error: queryError } = await buildQuery().range(offset, offset + QUERY_BATCH_SIZE - 1)
    if (queryError) throw queryError
    rows.push(...(data || []))
    if (!data || data.length < QUERY_BATCH_SIZE) return rows
  }
}

function fillDailySeries(rows, start, end, labels, locale) {
  const rowsByDate = new Map(rows.map((row) => [row.visit_date, row]))
  const result = []
  const date = new Date(`${start}T00:00:00Z`)
  const finalDate = new Date(`${end}T00:00:00Z`)

  while (date <= finalDate) {
    const key = date.toISOString().slice(0, 10)
    const row = rowsByDate.get(key)
    result.push({
      date: new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date),
      [labels.uniqueVisitors]: Number(row?.unique_visitors || 0),
      [labels.pageViews]: Number(row?.page_views || 0),
    })
    date.setUTCDate(date.getUTCDate() + 1)
  }
  return result
}

function translateCategory(name, labels) {
  return ({
    linkedin: labels.linkedin,
    whatsapp: labels.whatsappSource,
    google: labels.google,
    direct: labels.direct,
    autre: labels.other,
    mobile: labels.mobile,
    desktop: labels.desktop,
    tablet: labels.tablet,
  })[name] || name
}

function MetricCard({ label, value, change, suffix = '' }) {
  const { lang } = useSettings()
  const labels = copyByLanguage[lang]
  const delta = percentChange(change.current, change.previous)
  const isPositive = change.inverse ? delta <= 0 : delta >= 0
  const deltaLabel = delta === null
    ? labels.noComparison
    : `${delta > 0 ? '+' : ''}${delta.toFixed(1)}% ${labels.vsPrevious}`

  return (
    <article>
      <span>{label}</span>
      <strong>{value}{suffix}</strong>
      <small className={delta === null ? '' : isPositive ? 'analytics-delta-positive' : 'analytics-delta-negative'}>{deltaLabel}</small>
    </article>
  )
}

function ChartPanel({ title, children, className = '' }) {
  return (
    <section className={`admin-list-panel analytics-panel ${className}`}>
      <div className="admin-panel-heading"><h2>{title}</h2></div>
      <div className="analytics-chart">{children}</div>
    </section>
  )
}

export default function AnalyticsDashboard() {
  const { lang } = useSettings()
  const labels = copyByLanguage[lang]
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US'
  const [preset, setPreset] = useState('30d')
  const [range, setRange] = useState(() => getAnalyticsDateRange('30d'))
  const [customStart, setCustomStart] = useState(range.start)
  const [customEnd, setCustomEnd] = useState(range.end)
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [exportError, setExportError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [liveError, setLiveError] = useState('')
  const requestId = useRef(0)

  const loadDashboard = useCallback(async (quiet = false) => {
    const currentRequest = ++requestId.current
    if (!quiet) setLoading(true)
    setError('')
    const selectRange = (view, dateColumn = 'visit_date', dimensionColumns = []) => () => {
      let query = supabase
        .from(view)
        .select('*')
        .gte(dateColumn, range.start)
        .lte(dateColumn, range.end)
        .order(dateColumn)
      for (const dimensionColumn of dimensionColumns) query = query.order(dimensionColumn)
      return query
    }

    try {
      const results = await Promise.all([
        fetchAllPages(() => supabase.from('analytics_daily').select('*').gte('visit_date', range.previousStart).lte('visit_date', range.end).order('visit_date')),
        fetchAllPages(selectRange('analytics_sources', 'visit_date', ['source'])),
        fetchAllPages(selectRange('analytics_devices', 'visit_date', ['device'])),
        fetchAllPages(selectRange('analytics_locations', 'visit_date', ['country', 'city'])),
        fetchAllPages(selectRange('analytics_browsers', 'visit_date', ['browser'])),
        fetchAllPages(selectRange('analytics_top_pages', 'visit_date', ['page'])),
        fetchAllPages(selectRange('analytics_event_totals', 'event_date', ['name'])),
        supabase.rpc('analytics_period_summary', { p_start: range.start, p_end: range.end }),
        supabase.rpc('analytics_period_summary', { p_start: range.previousStart, p_end: range.previousEnd }),
        supabase.from('visits').select('created_at,page,source,device,browser,country,city,duration_seconds').order('created_at', { ascending: false }).limit(20),
        supabase.from('analytics_live_visitors').select('active_visitors').maybeSingle(),
      ])
      const [
        dailyResult,
        sourcesResult,
        devicesResult,
        locationsResult,
        browsersResult,
        pagesResult,
        eventsResult,
        currentSummaryResult,
        previousSummaryResult,
        recentResult,
        liveResult,
      ] = results
      const liveLoadError = liveResult.error
      const nextDashboard = {
        daily: dailyResult,
        sources: sourcesResult,
        devices: devicesResult,
        locations: locationsResult,
        browsers: browsersResult,
        pages: pagesResult,
        events: eventsResult,
        current: assertQuery(currentSummaryResult)[0] || emptySummary,
        previous: assertQuery(previousSummaryResult)[0] || emptySummary,
        recent: assertQuery(recentResult),
        live: liveResult.data?.active_visitors || 0,
      }
      if (currentRequest === requestId.current) {
        setDashboard(nextDashboard)
        setLiveError(liveLoadError ? labels.loadError : '')
      }
    } catch (loadError) {
      if (currentRequest === requestId.current) {
        setError(`${labels.loadError} ${loadError.message || ''}`.trim())
        if (quiet) setLiveError(labels.loadError)
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }, [labels.loadError, range])

  useEffect(() => {
    loadDashboard()
    let refreshTimer
    const channel = supabase
      .channel('analytics-realtime-visits')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'visits' }, () => {
        window.clearTimeout(refreshTimer)
        refreshTimer = window.setTimeout(() => loadDashboard(true), 500)
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setLiveError(labels.loadError)
        if (status === 'SUBSCRIBED') setLiveError('')
      })
    const interval = window.setInterval(() => loadDashboard(true), 30000)

    return () => {
      window.clearTimeout(refreshTimer)
      window.clearInterval(interval)
      void supabase.removeChannel(channel)
    }
  }, [labels.loadError, loadDashboard])

  const chartData = useMemo(() => fillDailySeries(
    dashboard?.daily.filter((row) => row.visit_date >= range.start && row.visit_date <= range.end) || [],
    range.start,
    range.end,
    labels,
    locale,
  ), [dashboard, labels, locale, range])
  const sourceData = useMemo(() => sumBy(dashboard?.sources || [], 'source').map((item) => ({
    ...item,
    name: translateCategory(item.name, labels),
  })), [dashboard, labels])
  const deviceData = useMemo(() => sumBy(dashboard?.devices || [], 'device').map((item) => ({
    ...item,
    name: translateCategory(item.name, labels),
  })), [dashboard, labels])
  const topPages = useMemo(() => sumBy(dashboard?.pages || [], 'page').slice(0, 8), [dashboard])
  const locations = useMemo(() => sumBy(
    (dashboard?.locations || []).map((row) => ({
      ...row,
      location: `${row.city}, ${row.country}`,
    })),
    'location',
  ).slice(0, 8), [dashboard])
  const browserData = useMemo(() => sumBy(dashboard?.browsers || [], 'browser').slice(0, 8), [dashboard])
  const eventTotals = useMemo(() => sumBy(dashboard?.events || [], 'name', 'total'), [dashboard])

  function choosePreset(value) {
    setPreset(value)
    if (value !== 'custom') {
      const nextRange = getAnalyticsDateRange(value)
      setRange(nextRange)
      setCustomStart(nextRange.start)
      setCustomEnd(nextRange.end)
    }
  }

  function applyCustomRange(event) {
    event.preventDefault()
    try {
      setRange(getAnalyticsDateRange('custom', customStart, customEnd))
      setPreset('custom')
      setError('')
    } catch (rangeError) {
      setError(rangeError.message)
    }
  }

  async function exportCsv() {
    setExportError('')
    setExporting(true)
    const exclusiveEnd = new Date(`${range.end}T00:00:00Z`)
    exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1)
    const rows = []
    const batchSize = 1000
    try {
      for (let offset = 0; ; offset += batchSize) {
        const { data, error: exportQueryError } = await supabase
          .from('visits')
          .select('id,created_at,page,source,device,browser,country,city,duration_seconds')
          .gte('created_at', `${range.start}T00:00:00Z`)
          .lt('created_at', exclusiveEnd.toISOString())
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(offset, offset + batchSize - 1)
        if (exportQueryError) throw exportQueryError
        rows.push(...(data || []))
        if (!data || data.length < batchSize) break
      }

      const csv = `\uFEFF${buildVisitsCsv(rows)}`
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `portfolio-visites-${range.start}-${range.end}.csv`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (exportQueryError) {
      setExportError(`${labels.exportError} ${exportQueryError.message || ''}`.trim())
    } finally {
      setExporting(false)
    }
  }

  const metricCards = dashboard ? [
    { label: labels.visitors, value: Number(dashboard.current.unique_visitors || 0).toLocaleString(locale), current: dashboard.current.unique_visitors, previous: dashboard.previous.unique_visitors },
    { label: labels.pageViews, value: Number(dashboard.current.page_views || 0).toLocaleString(locale), current: dashboard.current.page_views, previous: dashboard.previous.page_views },
    { label: labels.averageDuration, value: formatDuration(dashboard.current.average_duration_seconds, locale), current: dashboard.current.average_duration_seconds, previous: dashboard.previous.average_duration_seconds },
    { label: labels.bounceRate, value: Number(dashboard.current.bounce_rate || 0).toLocaleString(locale, { maximumFractionDigits: 1 }), suffix: '%', current: dashboard.current.bounce_rate, previous: dashboard.previous.bounce_rate, inverse: true },
  ] : []
  const conversionCards = [
    { key: 'contact_click', label: labels.contact, Icon: FaMousePointer },
    { key: 'whatsapp_click', label: labels.whatsapp, Icon: FaWhatsapp },
    { key: 'email_click', label: labels.email, Icon: FaEnvelope },
    { key: 'cv_download', label: labels.cv, Icon: FaFileDownload },
    { key: 'project_click', label: labels.project, Icon: FaProjectDiagram },
    { key: 'form_submit', label: labels.form, Icon: FaEnvelope },
  ]

  return (
    <section className="analytics-dashboard">
      <div className="admin-page-heading analytics-heading">
        <div>
          <span className="admin-eyebrow">{labels.eyebrow}</span>
          <h1>{labels.title}</h1>
          <p>{labels.description}</p>
        </div>
        <div className="analytics-heading-actions">
          <button className="admin-secondary-button" type="button" onClick={() => loadDashboard()} disabled={loading}>
            <FaSyncAlt aria-hidden="true" /> {loading ? labels.refreshing : labels.refresh}
          </button>
          <button className="admin-primary-button" type="button" onClick={exportCsv} disabled={exporting}>
            {exporting ? labels.exporting : labels.export}
          </button>
        </div>
      </div>

      <div className="analytics-filters">
        <div className="admin-filters" role="group" aria-label={labels.title}>
          {[
            ['7d', labels.sevenDays],
            ['30d', labels.thirtyDays],
            ['12m', labels.twelveMonths],
            ['custom', labels.custom],
          ].map(([value, label]) => (
            <button key={value} type="button" className={preset === value ? 'is-active' : ''} onClick={() => choosePreset(value)}>{label}</button>
          ))}
        </div>
        {preset === 'custom' && (
          <form className="analytics-date-form" onSubmit={applyCustomRange}>
            <label>{labels.start}<input type="date" value={customStart} max={customEnd} onChange={(event) => setCustomStart(event.target.value)} required /></label>
            <label>{labels.end}<input type="date" value={customEnd} min={customStart} onChange={(event) => setCustomEnd(event.target.value)} required /></label>
            <button className="admin-secondary-button" type="submit">{labels.apply}</button>
          </form>
        )}
      </div>

      {error && <p className="admin-error analytics-error" role="alert">{error}</p>}
      {exportError && <p className="admin-error analytics-error" role="alert">{exportError}</p>}
      {loading && !dashboard && <p className="admin-empty" role="status">{labels.refreshing}</p>}
      {dashboard && (
        <>
          <div className="analytics-kpi-grid">
            {metricCards.map((metric) => (
              <MetricCard key={metric.label} label={metric.label} value={metric.value} suffix={metric.suffix} change={metric} />
            ))}
          </div>

          <ChartPanel title={labels.visitsChart} className="analytics-wide-panel">
            <Suspense fallback={<p className="admin-empty" role="status">{labels.refreshing}</p>}>
              <AnalyticsChart type="trend" data={chartData} labels={labels} />
            </Suspense>
          </ChartPanel>

          <div className="analytics-two-column">
            <ChartPanel title={labels.sources}>
              <Suspense fallback={<p className="admin-empty" role="status">{labels.refreshing}</p>}>
                <AnalyticsChart type="sources" data={sourceData} labels={labels} colors={chartColors} />
              </Suspense>
            </ChartPanel>
            <ChartPanel title={labels.topPages}>
              <Suspense fallback={<p className="admin-empty" role="status">{labels.refreshing}</p>}>
                <AnalyticsChart type="pages" data={topPages} labels={labels} />
              </Suspense>
            </ChartPanel>
          </div>

          <section className="analytics-conversions">
            <h2>{labels.conversions}</h2>
            <div className="analytics-conversion-grid">
              {conversionCards.map(({ key, label, Icon }) => (
                <article key={key}>
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                  <strong>{Number(eventTotals.find((event) => event.name === key)?.value || 0).toLocaleString(locale)}</strong>
                </article>
              ))}
            </div>
          </section>

          <div className="analytics-detail-grid">
            <ChartPanel title={labels.devices}>
              <AnalyticsList rows={deviceData} emptyText={labels.noData} />
            </ChartPanel>
            <ChartPanel title={labels.locations}>
              <AnalyticsList rows={locations} emptyText={labels.noData} />
            </ChartPanel>
            <ChartPanel title={labels.browsers}>
              <AnalyticsList rows={browserData} emptyText={labels.noData} />
            </ChartPanel>
            <ChartPanel title={labels.live} className="analytics-live-panel">
              <div className="analytics-live-count">
                <span className="analytics-live-indicator" aria-hidden="true" />
                <strong>{Number(dashboard.live).toLocaleString(locale)}</strong>
              </div>
              <p>{labels.lastFiveMinutes}</p>
              {liveError && <small className="admin-error">{liveError}</small>}
            </ChartPanel>
          </div>

          <section className="admin-list-panel analytics-recent-panel">
            <div className="admin-panel-heading"><h2>{labels.recent}</h2></div>
            {dashboard.recent.length ? (
              <div className="analytics-table-scroll">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>{labels.date}</th>
                      <th>{labels.page}</th>
                      <th>{labels.source}</th>
                      <th>{labels.device}</th>
                      <th>{labels.location}</th>
                      <th>{labels.browser}</th>
                      <th>{labels.duration}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recent.map((visit, index) => (
                      <tr key={`${visit.created_at}-${visit.page}-${index}`}>
                        <td>{new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(visit.created_at))}</td>
                        <td><code>{visit.page}</code></td>
                        <td>{translateCategory(visit.source, labels)}</td>
                        <td>{translateCategory(visit.device, labels)}</td>
                        <td>{[visit.city, visit.country].filter(Boolean).join(', ') || '—'}</td>
                        <td>{visit.browser}</td>
                        <td>{formatDuration(visit.duration_seconds, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="admin-empty">{labels.noRecent}</p>}
          </section>
          <p className="analytics-period-note">{range.start} — {range.end}</p>
        </>
      )}
    </section>
  )
}

function AnalyticsList({ rows, emptyText }) {
  if (!rows.length) return <p className="admin-empty">{emptyText}</p>
  return (
    <ol className="analytics-list">
      {rows.map(({ name, value }, index) => (
        <li key={name}>
          <span className="analytics-list-rank">{index + 1}</span>
          <span className="analytics-list-label" title={name}>{name}</span>
          <strong>{Number(value).toLocaleString()}</strong>
        </li>
      ))}
    </ol>
  )
}
