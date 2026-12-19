import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { digest, operators, limit, RateLimit, mailTransport } from '../services/api/access.ts'
import { database } from '../services/api/store.ts'

test('production operator access excludes the legacy key and restricts payout transitions', () => {
  const viewer = randomBytes(32).toString('hex'),
    reviewer = randomBytes(32).toString('hex'),
    legacy = randomBytes(32).toString('hex')
  const env = {
    NODE_ENV: 'production',
    ADMIN_KEY: legacy,
    ADMIN_ACCESS: JSON.stringify([
      { name: 'audit', digest: digest(viewer), role: 'viewer' },
      { name: 'finance', digest: digest(reviewer), role: 'reviewer' },
    ]),
  }
  const access = operators(env)
  assert.equal(access(viewer, false), 'audit')
  assert.throws(() => access(viewer, true))
  assert.equal(access(reviewer, true), 'finance')
  assert.throws(() => access(legacy, false))
  assert.throws(() => operators({ ...env, ADMIN_ACCESS: '[]' })(legacy, false))
})
test('database request budgets count failures, isolate scopes and expire', () => {
  const s = database(':memory:')
  limit(s, 'ip', 'first', 1, 0)
  assert.throws(() => limit(s, 'ip', 'first', 1, 59000), RateLimit)
  limit(s, 'account', 'first', 1, 59000)
  limit(s, 'ip', 'second', 1, 59000)
  limit(s, 'ip', 'first', 1, 60000)
  assert.equal(s.all('SELECT * FROM limits').length, 3)
  s.tick(121000)
  assert.equal(s.all('SELECT * FROM limits').length, 0)
  s.db.close()
})
test('mail transport requires production config and never sends from tests', async () => {
  const env = {
    NODE_ENV: 'production',
    MAIL_FROM: 'notify@example.invalid',
    RESEND_API_KEY: 'test-only',
  }
  assert.throws(() => mailTransport({ NODE_ENV: 'production' }))
  assert.equal(mailTransport({ ...env, NODE_ENV: 'test' }), null)
  const mail = { email: 'player@example.invalid', purpose: 'verify', code: 'example', expires: '' }
  let delivered = false
  const send = mailTransport(env, async (_, options) => {
    const msg = JSON.parse(String(options?.body))
    delivered = msg.to[0] === mail.email && msg.text.includes(mail.code)
    return new Response('{}')
  })
  await send!(mail)
  assert.equal(delivered, true)
  await assert.rejects(
    mailTransport(env, async () => new Response('', { status: 503 }))!(mail),
    /Email unavailable/,
  )
})
