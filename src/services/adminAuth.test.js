import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./supabase', () => ({
  supabase: {
    functions: { invoke: vi.fn() },
    auth: { setSession: vi.fn() },
  },
}))

import { supabase } from './supabase'
import { signInAdmin } from './adminAuth'

describe('admin authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reports the server lockout duration without creating a session', async () => {
    supabase.functions.invoke.mockResolvedValue({
      data: { ok: false, locked: true, retry_after_seconds: 240 },
      error: null,
    })

    await expect(signInAdmin('admin@example.com', 'wrong')).resolves.toEqual({
      status: 'locked',
      retryAfterSeconds: 240,
    })
    expect(supabase.auth.setSession).not.toHaveBeenCalled()
  })

  it('establishes a Supabase session when the server authenticates successfully', async () => {
    const user = { id: 'admin-user' }
    supabase.functions.invoke.mockResolvedValue({
      data: { ok: true, access_token: 'access-token', refresh_token: 'refresh-token', user },
      error: null,
    })
    supabase.auth.setSession.mockResolvedValue({ error: null })

    await expect(signInAdmin('admin@example.com', 'correct')).resolves.toEqual({
      status: 'signed-in',
      user,
    })
    expect(supabase.auth.setSession).toHaveBeenCalledWith({
      access_token: 'access-token',
      refresh_token: 'refresh-token',
    })
  })

  it('does not continue when the function call or session setup fails', async () => {
    supabase.functions.invoke.mockResolvedValue({ data: null, error: new Error('offline') })
    await expect(signInAdmin('admin@example.com', 'correct')).resolves.toEqual({ status: 'unavailable' })

    supabase.functions.invoke.mockResolvedValue({
      data: { ok: true, access_token: 'access-token', refresh_token: 'refresh-token', user: { id: 'admin-user' } },
      error: null,
    })
    supabase.auth.setSession.mockResolvedValue({ error: new Error('session rejected') })
    await expect(signInAdmin('admin@example.com', 'correct')).resolves.toEqual({ status: 'unavailable' })
  })
})
