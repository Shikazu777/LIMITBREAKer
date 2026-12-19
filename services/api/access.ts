import { createHash, timingSafeEqual } from 'node:crypto'
import { guard, type Store } from './store.ts'
export const digest = (value: string) => createHash('sha256').update(value).digest('hex')
export class RateLimit extends Error {}
// One atomic operation per bucket. Rejections survive a failed business transaction.
export function limit(store: Store, scope: string, identity: string, max: number, now = Date.now()) {
  const key = digest(scope + '\0' + identity)
  const result = store.one(
    `INSERT INTO limits(bucket,hits,until) VALUES(?,1,?)
 ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN until<=? THEN 1 ELSE hits+1 END,
 until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING hits`,
    key,
    now + 60000,
    now,
    now,
  )
  if (result.hits > max) throw new RateLimit('Slow down and retry in one minute.')
}
export function operators(env: NodeJS.ProcessEnv) {
  const config = JSON.parse(env.ADMIN_ACCESS ?? '[]')
  guard(Array.isArray(config), 'Invalid ADMIN_ACCESS.')
  const seen = new Set<string>()
  for (const entry of config) {
    guard(
      typeof entry?.name === 'string' &&
        /^[a-z0-9_-]{1,48}$/i.test(entry.name) &&
        ['viewer', 'reviewer'].includes(entry.role) &&
        typeof entry.digest === 'string' &&
        /^[a-f0-9]{64}$/.test(entry.digest) &&
        !seen.has(entry.name) &&
        !seen.has(entry.digest),
      'Invalid or duplicate operator.',
    )
    seen.add(entry.name)
    seen.add(entry.digest)
  }
  if (!config.length && env.NODE_ENV !== 'production' && env.ADMIN_KEY && env.ADMIN_KEY.length >= 24)
    config.push({ name: 'local', role: 'reviewer', digest: digest(env.ADMIN_KEY) })
  return (token: string, write: boolean) => {
    const hash = Buffer.from(digest(token))
    const operator = config.find((e) => timingSafeEqual(hash, Buffer.from(e.digest)))
    guard(
      token.length >= 24 && operator && (!write || operator.role === 'reviewer'),
      'Admin access denied.',
    )
    return String(operator.name)
  }
}
export type Mail = { email: string; code: string; purpose: string; expires: string }
export function mailTransport(env: NodeJS.ProcessEnv, send = fetch) {
  if (env.NODE_ENV === 'test') return null
  const key = env.RESEND_API_KEY,
    from = env.MAIL_FROM
  if (!key && !from && env.NODE_ENV !== 'production') return null
  guard(key && from, 'Set both RESEND_API_KEY and MAIL_FROM for email delivery.')
  return async (message: Mail) => {
    const subject = message.purpose === 'reset' ? 'Reset your password' : 'Verify your email'
    try {
      const response = await send('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(7000),
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [message.email],
          subject: 'LIMITBREAK • ' + subject,
          text:
            subject +
            ' with this single-use code: ' +
            message.code +
            '. It expires in 15 minutes. If you did not request this, ignore this email.',
        }),
      })
      if (response.ok) return
    } catch {}
    throw Error('Email unavailable. Try signing in or requesting a code again.')
  }
}
