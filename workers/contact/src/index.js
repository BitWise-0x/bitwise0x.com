// Contact form endpoint: verifies the Turnstile token and emails the message to
// a fixed address. Sender and recipient come only from the Worker's own
// configuration, so a request can never turn this into an open relay.

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const ACTION = 'contact'
const MAX_BODY_BYTES = 64 * 1024
const MAX_TOKEN_LENGTH = 2048
const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 5000

// the HTML standard's pattern for type=email, plus: no stray dots, and a dotted domain
const EMAIL_PATTERN =
  /^(?!\.)(?!.*\.\.)(?!.*\.@)[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/i

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return reply(405, 'Method not allowed', { Allow: 'POST' })
    }
    if (!env.TO_ADDRESS || !env.TURNSTILE_SECRET) {
      console.error('TO_ADDRESS or TURNSTILE_SECRET is not set')
      return reply(503, 'Contact form is not configured')
    }

    const ip = request.headers.get('CF-Connecting-IP') ?? ''
    const { success: allowed } = await env.RATE_LIMITER.limit({ key: ip })
    if (!allowed) return reply(429, 'Too many messages. Try again in a minute.')

    const body = await readBody(request)
    if (!body) return reply(413, 'Message is too long')

    let form
    try {
      const contentType = request.headers.get('Content-Type') ?? ''
      form = await new Response(body, { headers: { 'Content-Type': contentType } }).formData()
    } catch {
      return reply(400, 'Invalid form data')
    }

    // hidden from people, so only a bot fills it in; it gets the normal answer
    if (field(form, 'reference_code')) {
      console.log('Dropped a submission that filled the trap field')
      return reply(200)
    }

    const name = field(form, 'name')
      .replace(/[\p{Bidi_Control}\u200b\ufeff]/gu, '')
      .replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ')
      .trim()
    const email = field(form, 'email')
    // browsers submit line breaks as CRLF, which would count twice against the limit
    const message = field(form, 'message')
      .replace(/\r\n?/g, '\n')
      .replace(/[^\P{Cc}\n\t]/gu, '')
    if (!name || name.length > MAX_NAME_LENGTH) return reply(400, 'Enter your name')
    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
      return reply(400, 'Enter a valid email address')
    }
    if (!message) return reply(400, 'Enter a message')
    if (message.length > MAX_MESSAGE_LENGTH) return reply(400, 'Message is too long')

    let verified
    try {
      verified = await verifyToken(field(form, 'cf-turnstile-response'), ip, env)
    } catch (error) {
      console.error('Turnstile verification failed', error)
      return reply(502, 'Could not verify the request. Try again.')
    }
    if (!verified) return reply(403, 'Verification failed. Try again.')

    try {
      await env.EMAIL.send({
        from: { email: env.FROM_ADDRESS, name: 'BitWise contact form' },
        to: env.TO_ADDRESS,
        replyTo: email,
        subject: `Contact form: ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`,
      })
    } catch (error) {
      console.error('Email sending failed', error)
      return reply(502, 'Message could not be sent. Try again later.')
    }

    return reply(200)
  },
}

// Tokens are single use. Action and hostname are checked too, so a token solved
// for another form or site is refused.
async function verifyToken(token, ip, env) {
  if (!token || token.length > MAX_TOKEN_LENGTH) return false

  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token })
  if (ip) body.set('remoteip', ip)

  const response = await fetch(SITEVERIFY, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`siteverify answered ${response.status}`)

  const result = await response.json()
  const hostnames = env.TURNSTILE_HOSTNAMES.split(',').map((hostname) => hostname.trim())
  // siteverify returns no action for Cloudflare's test secrets, used in local development
  const actionMatches =
    result.action === ACTION || result.metadata?.result_with_testing_key === true
  const verified = result.success === true && actionMatches && hostnames.includes(result.hostname)
  if (!verified) {
    console.log('Turnstile refused a submission', {
      codes: result['error-codes'],
      action: result.action,
      hostname: result.hostname,
    })
  }
  return verified
}

// counts the bytes as they arrive, since Content-Length can be missing
async function readBody(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) return null
    chunks.push(chunk)
  }
  return new Blob(chunks)
}

function field(form, key) {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function reply(status, error, headers = {}) {
  return Response.json(error ? { error } : { ok: true }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  })
}
