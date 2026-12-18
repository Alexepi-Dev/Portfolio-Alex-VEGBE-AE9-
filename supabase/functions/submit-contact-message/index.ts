import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Vary': 'Origin',
}

function jsonResponse(status: number, body: Record<string, unknown>, origin?: string) {
  const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  const headers = new Headers(corsHeaders)
  if (origin && allowedOrigins.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin)
  }
  return new Response(JSON.stringify(body), { status, headers })
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin') || ''
  const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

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
  if (contentLength > 12000) {
    return jsonResponse(413, { error: 'Request is too large.' }, origin)
  }

  const secret = Deno.env.get('TURNSTILE_SECRET_KEY')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!secret || !supabaseUrl || !serviceRoleKey) {
    console.error('Contact function is missing required server configuration.')
    return jsonResponse(500, { error: 'Contact service is not configured.' }, origin)
  }

  let payload: Record<string, unknown>
  try {
    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > 12000) {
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

  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const email = typeof payload.email === 'string' ? payload.email.trim() : ''
  const subject = typeof payload.subject === 'string' ? payload.subject.trim() : ''
  const message = typeof payload.message === 'string' ? payload.message.trim() : ''
  const privacyConsent = payload.privacyConsent === true
  const token = typeof payload.token === 'string' ? payload.token.trim() : ''

  if (typeof payload.website === 'string' && payload.website.trim()) {
    return jsonResponse(400, { error: 'Invalid contact request.' }, origin)
  }
  if (
    name.length < 1 || name.length > 120 ||
    email.length < 3 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    subject.length < 1 || subject.length > 120 ||
    message.length < 1 || message.length > 5000 ||
    !privacyConsent ||
    !token
  ) {
    return jsonResponse(400, { error: 'Please check the contact form fields.' }, origin)
  }

  let originHostname: string
  try {
    originHostname = new URL(origin).hostname
  } catch {
    return jsonResponse(400, { error: 'Invalid request origin.' }, origin)
  }
  const verification = new URLSearchParams({ secret, response: token })
  const remoteIp = request.headers.get('cf-connecting-ip')
  if (remoteIp) verification.set('remoteip', remoteIp)
  let verificationResponse: Response
  try {
    verificationResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verification,
    })
  } catch {
    return jsonResponse(502, { error: 'Spam verification is temporarily unavailable.' }, origin)
  }
  if (!verificationResponse.ok) {
    console.error(`Turnstile verification failed with status ${verificationResponse.status}.`)
    return jsonResponse(502, { error: 'Spam verification is temporarily unavailable.' }, origin)
  }

  let verificationResult: { success?: boolean; hostname?: string }
  try {
    verificationResult = await verificationResponse.json()
  } catch {
    console.error('Turnstile verification returned an invalid response.')
    return jsonResponse(502, { error: 'Spam verification is temporarily unavailable.' }, origin)
  }
  if (!verificationResult.success || verificationResult.hostname !== originHostname) {
    return jsonResponse(400, { error: 'Spam verification failed. Please try again.' }, origin)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { error } = await supabase.from('contact_messages').insert({
    name,
    email,
    subject,
    message,
    privacy_consent: privacyConsent,
  })
  if (error) {
    console.error('Unable to save contact message.', error)
    return jsonResponse(500, { error: 'Unable to save your message. Please try again later.' }, origin)
  }

  return jsonResponse(201, { ok: true }, origin)
})
