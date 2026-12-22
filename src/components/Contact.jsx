import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import { FaEnvelope, FaFileDownload, FaMapMarkerAlt, FaPaperPlane, FaWhatsapp } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { FORMSPREE_URL, offerDetails } from '../data/content'
import { isSupabaseConfigured, supabase } from '../services/supabase'
import { asset } from '../utils'
import Reveal from './Reveal'
import Magnetic from './Magnetic'
import { trackEvent } from '../services/tracker'

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()
const TURNSTILE_SCRIPT_ID = 'cloudflare-turnstile-api'
const subjectKeys = ['quote', 'collaboration', 'legal', 'other']

function getEmptyForm(subject = 'other') {
  return { nom: '', email: '', subject, service: '', message: '' }
}

export default function Contact() {
  const { t, siteSettings } = useSettings()
  const [searchParams] = useSearchParams()
  const requestedSubject = subjectKeys.includes(searchParams.get('subject')) ? searchParams.get('subject') : 'other'
  const requestedService = offerDetails.some(({ id }) => id === searchParams.get('service')) ? searchParams.get('service') : ''
  const [values, setValues] = useState(() => ({ ...getEmptyForm(requestedSubject), service: requestedService }))
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [toast, setToast] = useState(false)
  const [consent, setConsent] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const turnstileContainer = useRef(null)
  const turnstileWidget = useRef(null)

  useEffect(() => {
    setValues((current) => ({ ...current, subject: requestedSubject, service: requestedService }))
  }, [requestedSubject, requestedService])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(false), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileContainer.current) return undefined

    const renderWidget = () => {
      if (!window.turnstile || !turnstileContainer.current) return
      turnstileWidget.current = window.turnstile.render(turnstileContainer.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: setTurnstileToken,
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      })
    }

    let script = document.getElementById(TURNSTILE_SCRIPT_ID)
    if (!script) {
      script = document.createElement('script')
      script.id = TURNSTILE_SCRIPT_ID
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }
    const onScriptError = () => {
      setError(t.contact.captchaError)
      setStatus('error')
    }
    script.addEventListener('load', renderWidget)
    script.addEventListener('error', onScriptError)
    if (window.turnstile) renderWidget()

    return () => {
      script.removeEventListener('load', renderWidget)
      script.removeEventListener('error', onScriptError)
      if (turnstileWidget.current) {
        window.turnstile?.remove(turnstileWidget.current)
        turnstileWidget.current = null
      }
    }
  }, [t.contact.captchaError])

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (honeypot.trim() !== '') {
      setValues(getEmptyForm(requestedSubject))
      setHoneypot('')
      setStatus('idle')
      return
    }
    if (!consent) {
      setError(t.contact.consentError)
      setStatus('error')
      return
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setError(t.contact.captchaError)
      setStatus('error')
      return
    }

    const selectedOffer = offerDetails.find(({ id }) => id === values.service)
    if (values.subject === 'quote' && !selectedOffer) {
      setError(t.contact.serviceRequired)
      setStatus('error')
      return
    }
    const serviceName = selectedOffer ? t.orders.offers[selectedOffer.id].title : ''
    const messageSubject = values.subject === 'quote'
      ? `${t.contact.subjects.quote} : ${serviceName}`
      : t.contact.subjects[values.subject]

    setStatus('sending'); setError('')
    try {
      if (TURNSTILE_SITE_KEY) {
        if (!isSupabaseConfigured) throw new Error(t.contact.errorStore)
        const { error: saveError } = await supabase.functions.invoke('submit-contact-message', {
          body: {
            name: values.nom.trim(),
            email: values.email.trim(),
            subject: messageSubject,
            message: values.message.trim(),
            privacyConsent: consent,
            token: turnstileToken,
            website: honeypot,
          },
        })
        if (saveError) throw new Error(`${t.contact.errorStore} ${saveError.message}`)
      } else if (isSupabaseConfigured) {
        const { error: saveError } = await supabase.from('contact_messages').insert({
          name: values.nom.trim(),
          email: values.email.trim(),
          subject: messageSubject,
          message: values.message.trim(),
          privacy_consent: consent,
        })
        if (saveError) throw new Error(`${t.contact.errorStore} ${saveError.message}`)
      }

      const payload = {
        ...values,
        nom: values.nom.trim(),
        email: values.email.trim(),
        subject: messageSubject,
        service: values.subject === 'quote' ? serviceName : '',
        message: values.message.trim(),
        website: honeypot,
      }
      const response = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.error || t.contact.errorGeneric)
      }

      trackEvent('form_submit')
      setValues(getEmptyForm(requestedSubject))
      setConsent(false)
      setTurnstileToken('')
      if (TURNSTILE_SITE_KEY) window.turnstile?.reset(turnstileWidget.current)
      setStatus('idle')
      setToast(true)
    } catch (submitError) {
      setError(submitError.message || t.contact.errorNetwork)
      setStatus('error')
      if (TURNSTILE_SITE_KEY) {
        setTurnstileToken('')
        window.turnstile?.reset(turnstileWidget.current)
      }
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="container contact-grid">
        <Reveal className="contact-info">
          <div className="contact-header">
            <span className="eyebrow">{t.labels.contact}</span>
            <h2>{t.contact.title}</h2>
            <p>{t.contact.subtitle}</p>
          </div>
          <div className="contact-extras">
            {siteSettings.cvPath && (
              <Magnetic><a href={siteSettings.cvPath.startsWith('http') ? siteSettings.cvPath : asset(siteSettings.cvPath)} download="CV-Alex-VEGBE.pdf" className="btn btn-ghost" onClick={() => trackEvent('cv_download')}>
                <FaFileDownload aria-hidden="true" /> {t.contact.downloadCv}
              </a></Magnetic>
            )}
            {siteSettings.email && (
              <Magnetic><a href={`mailto:${siteSettings.email}`} className="btn btn-ghost" onClick={() => trackEvent('email_click')}>
                <FaEnvelope aria-hidden="true" /> {t.contact.directEmail}
              </a></Magnetic>
            )}
            {siteSettings.whatsapp && (
              <Magnetic><a href={siteSettings.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" onClick={() => trackEvent('whatsapp_click')}>
                <FaWhatsapp aria-hidden="true" /> {t.contact.directWhatsapp}
              </a></Magnetic>
            )}
            {siteSettings.location && (
              <span className="contact-location"><FaMapMarkerAlt aria-hidden="true" /> {siteSettings.location}</span>
            )}
          </div>
        </Reveal>
        <Reveal as="form" onSubmit={onSubmit} delay={0.1} aria-label={t.contact.title}>
          <input
            type="text"
            name="website"
            className="hp-field"
            aria-hidden="true"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
          <div className="form-group-row">
            <label className="sr-only" htmlFor="contact-name">{t.contact.name}</label>
            <input id="contact-name" type="text" name="nom" placeholder={t.contact.name} autoComplete="name" maxLength={120} required value={values.nom} onChange={onChange} />
            <label className="sr-only" htmlFor="contact-email">{t.contact.email}</label>
            <input id="contact-email" type="email" name="email" placeholder={t.contact.email} autoComplete="email" maxLength={254} required value={values.email} onChange={onChange} />
          </div>
          <label className="contact-field-label" htmlFor="contact-subject">{t.contact.subject}</label>
          <select id="contact-subject" name="subject" required value={values.subject} onChange={onChange}>
            {subjectKeys.map((key) => <option key={key} value={key}>{t.contact.subjects[key]}</option>)}
          </select>
          <label className="contact-field-label" htmlFor="contact-service">{t.contact.service}</label>
          <select id="contact-service" name="service" required={values.subject === 'quote'} value={values.service} onChange={onChange}>
            <option value="">{t.contact.servicePlaceholder}</option>
            {offerDetails.map(({ id }) => <option key={id} value={id}>{t.orders.offers[id].title}</option>)}
          </select>
          <label className="sr-only" htmlFor="contact-message">{t.contact.message}</label>
          <textarea id="contact-message" name="message" rows="5" placeholder={t.contact.message} maxLength={5000} required value={values.message} onChange={onChange} />
          <label className="contact-consent">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
            <span>{t.contact.consent} <Link to="/confidentialite">{t.contact.privacyLink}</Link></span>
          </label>
          {TURNSTILE_SITE_KEY && (
            <div className="turnstile-wrap">
              <span className="contact-field-label">{t.contact.captcha}</span>
              <div ref={turnstileContainer} />
            </div>
          )}
          {status === 'error' && <p className="form-error" role="alert">{error}</p>}
          <Magnetic className="magnetic-full">
            <button type="submit" className="btn btn-full" disabled={status === 'sending'}>
              {status === 'sending' ? t.contact.sending : t.contact.send}
              <motion.span
                aria-hidden="true"
                animate={status === 'sending' ? { x: [0, 5, 0], y: [0, -3, 0] } : { x: 0, y: 0 }}
                transition={status === 'sending' ? { duration: 0.75, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.18 }}
              >
                <FaPaperPlane />
              </motion.span>
            </button>
          </Magnetic>
        </Reveal>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast contact-success-toast" role="status" aria-live="polite" initial={{ opacity: 0, y: 30, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 30, x: '-50%' }}>
            {t.contact.success}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
