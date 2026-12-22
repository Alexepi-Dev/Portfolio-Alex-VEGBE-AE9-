import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

const { supabaseMock } = vi.hoisted(() => ({
  supabaseMock: { from: vi.fn(), rpc: vi.fn() },
}))

vi.mock('../../services/supabase', () => ({ supabase: supabaseMock }))

import { supabase } from '../../services/supabase'
import AdminDashboardHome from './AdminDashboardHome'

function makeQuery(result) {
  const query = Promise.resolve(result)
  query.select = vi.fn(() => query)
  query.order = vi.fn(() => query)
  query.limit = vi.fn(() => query)
  query.gte = vi.fn(() => query)
  query.lte = vi.fn(() => query)
  return query
}

describe('AdminDashboardHome', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabase.from.mockImplementation((table) => makeQuery({
      data: table === 'contact_messages'
        ? [{ id: 'message-1', name: 'Amélie', subject: 'Demande de devis', status: 'new', created_at: '2026-12-22T10:00:00Z' }]
        : [{ visit_date: new Date().toISOString().slice(0, 10), unique_visitors: 3 }],
      error: null,
    }))
    supabase.rpc.mockResolvedValue({
      data: [{ unique_visitors: 42, page_views: 86 }],
      error: null,
    })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('shows recent messages and seven-day traffic with links to their dashboards', async () => {
    const onNavigate = vi.fn()
    render(<AdminDashboardHome title="Administration" subtitle="Résumé" onNavigate={onNavigate} />)

    expect(await screen.findByText('Amélie')).toBeTruthy()
    expect(screen.getByText('Demande de devis')).toBeTruthy()
    expect(screen.getByText('42')).toBeTruthy()
    expect(screen.getByText('86')).toBeTruthy()
    expect(screen.getByRole('list', { name: 'Visiteurs uniques par jour' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Tous les messages →' }))
    fireEvent.click(screen.getByRole('button', { name: 'Détails →' }))

    expect(onNavigate).toHaveBeenNthCalledWith(1, 'messages')
    expect(onNavigate).toHaveBeenNthCalledWith(2, 'visits')
  })
})
