import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Vary': 'Origin',
}

function getAllowedOrigins() {
  return (Deno.env.get('ALLOWED_ORIGINS') || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
}

function jsonResponse(status: number, body: Record<string, unknown>, origin?: string) {
  const headers = new Headers(corsHeaders)
  if (origin && getAllowedOrigins().includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin)
  }
  return new Response(JSON.stringify(body), { status, headers })
}

function retryAfterSeconds(lockedUntil: string | null) {
  if (!lockedUntil) return 0
  return Math.max(0, Math.ceil((new Date(lockedUntil).getTime() - Date.now()) / 1000))
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin') || ''
  const allowedOrigins = getAllowedOrigins()

  if (request.method === 'OPTIONS') {
    if (!allowedOrigins.includes(origin)) {
      return jsonResponse(403, { error: 'Origin not allowed.' }, origin)
    }
    return new Response(null, {
      status: 204,
      headers: {
        ...corsHeaders,
        'Access-Control-Allow-Origin': origin,
      },
    })
  }

  if (request.method !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' }, origin)
  }
  if (!origin || !allowedOrigins.includes(origin)) {
    return jsonResponse(403, { error: 'Origin not allowed.' }, origin)
  }

  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > 4096) {
    return jsonResponse(413, { error: 'Request is too large.' }, origin)
  }

  let payload: Record<string, unknown>
  try {
    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > 4096) {
      return jsonResponse(413, { error: 'Request is too large.' }, origin)
    }
    const parsedBody: unknown = JSON.parse(rawBody)
    if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
      return jsonResponse(400, { error: 'Invalid request body.' }, origin)
    }
    payload = parsedBody as Record<string, unknown>
  } catch {
    return jsonResponse(400, { error: 'Invalid request body.' }, origin)
  }

  const email = typeof payload.email === 'string' ? payload.email.trim() : ''
  const password = typeof payload.password === 'string' ? payload.password : ''
  if (email.length < 3 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 1 || password.length > 1024) {
    return jsonResponse(400, { error: 'Invalid credentials.' }, origin)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error('Admin sign-in function is missing required server configuration.')
    return jsonResponse(500, { error: 'Sign-in service is not configured.' }, origin)
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: lockout, error: lockoutError } = await serviceClient
    .from('admin_login_lockout')
    .select('locked_until')
    .eq('id', true)
    .single()

  if (lockoutError) {
    console.error('Unable to check admin sign-in lockout state.', lockoutError)
    return jsonResponse(503, { error: 'Sign-in service is temporarily unavailable.' }, origin)
  }

  const remainingSeconds = retryAfterSeconds(lockout.locked_until)
  if (remainingSeconds > 0) {
    return jsonResponse(200, {
      ok: false,
      locked: true,
      retry_after_seconds: remainingSeconds,
    }, origin)
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data, error: signInError } = await authClient.auth.signInWithPassword({ email, password })

  if (signInError) {
    if (signInError.status !== 400) {
      console.error('Supabase authentication request failed.', { status: signInError.status })
      return jsonResponse(503, { error: 'Sign-in service is temporarily unavailable.' }, origin)
    }

    const { data: attemptResult, error: attemptError } = await serviceClient.rpc('record_admin_login_failure')
    if (attemptError) {
      console.error('Unable to record admin sign-in failure.', attemptError)
      return jsonResponse(503, { error: 'Sign-in service is temporarily unavailable.' }, origin)
    }

    return jsonResponse(200, {
      ok: false,
      locked: attemptResult?.locked === true,
      retry_after_seconds: attemptResult?.retry_after_seconds || 0,
    }, origin)
  }

  if (!data.session || !data.user) {
    console.error('Supabase authentication succeeded without returning a session.')
    return jsonResponse(503, { error: 'Sign-in service is temporarily unavailable.' }, origin)
  }

  const { data: adminRecord, error: adminCheckError } = await serviceClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (adminCheckError) {
    console.error('Unable to verify admin access.', adminCheckError)
    return jsonResponse(503, { error: 'Sign-in service is temporarily unavailable.' }, origin)
  }
  if (!adminRecord) {
    return jsonResponse(200, { ok: false, locked: false, retry_after_seconds: 0 }, origin)
  }

  const { error: clearError } = await serviceClient.rpc('clear_admin_login_lockout')
  if (clearError) {
    console.error('Unable to clear admin sign-in lockout state.', clearError)
    return jsonResponse(503, { error: 'Sign-in service is temporarily unavailable.' }, origin)
  }

  return jsonResponse(200, {
    ok: true,
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    user: data.user,
  }, origin)
})
