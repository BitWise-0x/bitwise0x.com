'use client'

import { FormEvent, RefObject, useEffect, useRef, useState } from 'react'

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
// Cloudflare's always-pass test key; the exported build refuses to run without the real one
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'
const UNAVAILABLE = 'Verification is unavailable. Close this form and open it again.'
const UNSUPPORTED = 'Verification does not support this browser. Use another one.'
const LOAD_TIMEOUT_MS = 15_000
const VERIFY_TIMEOUT_MS = 20_000
const SEND_TIMEOUT_MS = 30_000
const FAILED = 'Message could not be sent. Try again.'

interface Turnstile {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined
  reset(widgetId: string): void
  remove(widgetId: string): void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

type Draft = { name: string; email: string; message: string }

export const emptyDraft = (): Draft => ({ name: '', email: '', message: '' })

let turnstileScript: Promise<Turnstile> | undefined

function loadTurnstile() {
  turnstileScript ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      clearTimeout(timer)
      turnstileScript = undefined
      script.remove()
      reject(new Error('Turnstile did not load'))
    }
    const timer = setTimeout(fail, LOAD_TIMEOUT_MS)
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => {
      if (!window.turnstile) return fail()
      clearTimeout(timer)
      resolve(window.turnstile)
    }
    script.onerror = fail
    document.head.appendChild(script)
  })
  return turnstileScript
}

interface Props {
  draft: RefObject<Draft>
  sending: boolean
  setSending: (sending: boolean) => void
}

export default function ContactForm({ draft, sending, setSending }: Props) {
  const [verified, setVerified] = useState(false)
  const [interactive, setInteractive] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const widgetRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)

  const removeWidget = () => {
    if (widgetId.current) window.turnstile?.remove(widgetId.current)
    widgetId.current = undefined
  }

  // Turnstile can stall without calling back; a check waiting on the visitor is not a stall
  useEffect(() => {
    if (verified || interactive || sending || sent) return
    const timer = setTimeout(() => setError(UNAVAILABLE), VERIFY_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [verified, interactive, sending, sent])

  useEffect(() => {
    let cancelled = false
    const block = (reason: string) => {
      setVerified(false)
      setError(reason)
    }
    const clearUnavailable = () => setError((current) => (current === UNAVAILABLE ? '' : current))

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !widgetRef.current) return
        widgetId.current = turnstile.render(widgetRef.current, {
          sitekey: SITE_KEY,
          action: 'contact',
          theme: 'dark',
          size: 'flexible',
          appearance: 'interaction-only',
          callback: () => {
            setVerified(true)
            clearUnavailable()
          },
          'before-interactive-callback': () => {
            setInteractive(true)
            clearUnavailable()
          },
          'after-interactive-callback': () => setInteractive(false),
          'expired-callback': () => setVerified(false),
          'error-callback': () => block(UNAVAILABLE),
          'unsupported-callback': () => block(UNSUPPORTED),
        })
      })
      .catch(() => {
        if (!cancelled) block(UNAVAILABLE)
      })

    return () => {
      cancelled = true
      removeWidget()
    }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = new FormData(event.currentTarget)
    setSending(true)
    setError('')

    let failure = ''
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        failure = result?.error || FAILED
      }
    } catch {
      failure = FAILED
    }

    setSending(false)
    if (!failure) {
      draft.current = emptyDraft()
      removeWidget()
      setSent(true)
      return
    }

    // tokens are single use, so a retry needs a new one
    setVerified(false)
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
    setError(failure)
  }

  if (sent) return <p role="status">Message sent.</p>

  // input rather than change: React skips change when a form filler sets the value itself
  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    const { name, value } = event.target as HTMLInputElement
    if (name in draft.current) draft.current = { ...draft.current, [name]: value }
  }

  return (
    <form className="contact-form" onSubmit={submit} onInput={saveDraft}>
      <label>
        Name
        <input
          type="text"
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          defaultValue={draft.current.name}
        />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          required
          defaultValue={draft.current.email}
        />
      </label>
      <label>
        Message
        <textarea name="message" maxLength={5000} required defaultValue={draft.current.message} />
      </label>
      {/* trap for bots: the Worker drops any message that fills it in */}
      <div className="contact-trap" aria-hidden="true">
        <input type="text" name="reference_code" tabIndex={-1} autoComplete="off" />
      </div>
      <div ref={widgetRef} />
      {error && (
        <p className="contact-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="contact-submit" disabled={!verified || sending}>
        {sending ? 'Sending' : verified || error ? 'Send' : 'Verifying'}
      </button>
    </form>
  )
}
