import { supabase } from './supabase'

export async function signInAdmin(email, password) {
  const { data, error } = await supabase.functions.invoke('admin-sign-in', {
    body: { email, password },
  })

  if (error) {
    console.error('Admin sign-in request failed.')
    return { status: 'unavailable' }
  }

  if (data?.ok !== true) {
    if (data?.locked) {
      return { status: 'locked', retryAfterSeconds: Number(data.retry_after_seconds) || 0 }
    }
    if (data?.ok === false) return { status: 'invalid' }
    return { status: 'unavailable' }
  }

  if (!data.access_token || !data.refresh_token || !data.user) {
    console.error('Admin sign-in response is missing session data.')
    return { status: 'unavailable' }
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
  })
  if (sessionError) {
    console.error('Unable to establish the admin session.', sessionError)
    return { status: 'unavailable' }
  }

  return { status: 'signed-in', user: data.user }
}
