import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from '../services/supabase'
import { beginVisit, finishVisit, refreshVisit, setTrackingAllowed, setVisitVisibility } from '../services/tracker'

export default function VisitTracker() {
  const { pathname, search } = useLocation()
  const [authorizedForTracking, setAuthorizedForTracking] = useState(false)
  const activeVisit = useRef(null)
  const lastLocation = useRef('')

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let active = true
    let authTimer

    const allowNonAdminTracking = async (session) => {
      if (!active) return
      if (!session) {
        setAuthorizedForTracking(true)
        return
      }

      const { data: isAdmin, error } = await supabase.rpc('is_admin_user')
      if (active) setAuthorizedForTracking(!error && isAdmin !== true)
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setAuthorizedForTracking(false)
        return
      }
      void allowNonAdminTracking(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      window.clearTimeout(authTimer)
      authTimer = window.setTimeout(() => {
        void allowNonAdminTracking(session)
      }, 0)
    })

    return () => {
      active = false
      window.clearTimeout(authTimer)
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    setTrackingAllowed(authorizedForTracking)
    const locationKey = `${pathname}${search}`
    const locationChanged = lastLocation.current !== locationKey

    if (locationChanged && activeVisit.current) {
      finishVisit(activeVisit.current)
      activeVisit.current = null
    }
    lastLocation.current = locationKey

    if (
      authorizedForTracking &&
      pathname !== '/administration' &&
      pathname !== '/ae9' &&
      !activeVisit.current
    ) {
      const page = pathname === '/' ? '/#accueil' : pathname
      activeVisit.current = beginVisit(page, { search })
    }
    if (!authorizedForTracking && activeVisit.current) {
      finishVisit(activeVisit.current)
      activeVisit.current = null
    }
  }, [authorizedForTracking, pathname, search])

  useEffect(() => {
    if (!authorizedForTracking || pathname !== '/' || typeof IntersectionObserver === 'undefined') return undefined
    const sections = document.querySelectorAll('main section[id]')
    const observer = new IntersectionObserver((entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top)
      const sectionId = visibleSections[0]?.target.id
      if (!sectionId) return

      const page = `/#${sectionId}`
      if (activeVisit.current?.page === page) return
      finishVisit(activeVisit.current)
      activeVisit.current = beginVisit(page, { search })
    }, {
      rootMargin: '-12% 0px -68% 0px',
      threshold: 0,
    })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [authorizedForTracking, pathname, search])

  useEffect(() => {
    const onVisibilityChange = () => {
      setVisitVisibility(activeVisit.current, document.visibilityState === 'visible')
    }
    const onBeforeUnload = () => finishVisit(activeVisit.current)
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === 'visible') refreshVisit(activeVisit.current)
    }, 60000)

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      window.clearInterval(heartbeat)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [])

  return null
}
