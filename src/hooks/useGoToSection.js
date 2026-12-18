import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { scrollToSection } from '../utils'

// Fait défiler vers une section de l'accueil, ou revient d'abord à l'accueil depuis une autre page.
export default function useGoToSection(afterGo) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return useCallback((event, id) => {
    event.preventDefault()
    if (pathname === '/') scrollToSection(id)
    else navigate('/', { state: { scrollTo: id } })
    if (afterGo) afterGo()
  }, [afterGo, navigate, pathname])
}
