import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, readFileSync, unlinkSync } from 'node:fs'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import type { Sample } from '../packages/pose.ts'

const root = fileURLToPath(new URL('../', import.meta.url))

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address()
      const port = typeof addr === 'object' && addr ? addr.port : 0
      srv.close(() => resolve(port))
    })
  })
}

function squatFrames(reps: number): Sample[] {
  const f: Sample[] = []
  for (let t = 0; t <= 3000; t += 500) f.push([t, 180, 180, 96])
  let t = 3000
  for (let i = 0; i < reps; i++) {
    for (const a of [110, 90, 90, 120, 180]) {
      t += 100
      f.push([t, a, 180, 96])
    }
  }
  return f
}

async function startServer(port: number) {
  const child = spawn(process.execPath, ['services/api/server.ts'], {
    cwd: root,
    env: {
      ...process.env,
      NODE_ENV: 'test',
      DEMO: '0',
      ADMIN_ACCESS: '[]',
      PORT: String(port),
      HOST: '127.0.0.1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('API startup timed out')), 10000)
    let out = ''
    child.stdout.on('data', (chunk) => {
      out += chunk.toString()
      if (out.includes('LIMITBREAK API ready')) {
        clearTimeout(timer)
        resolve()
      }
    })
    child.stderr.on('data', (chunk) => {
      out += chunk.toString()
    })
    child.on('exit', (code) => {
      clearTimeout(timer)
      reject(new Error(`API exited early (${code}): ${out}`))
    })
  })
  return child
}

test('verified training HTTP journey: over-target set, replay, manual, lost tracking, rest and reload', async () => {
  const port = await freePort()
  const base = `http://127.0.0.1:${port}`
  const email = `integration-${Date.now()}@example.com`
  const mailFile = `${root}.dev/mail/${createHash('sha256').update(email).digest('hex')}.json`
  const child = await startServer(port)
  let token = ''

  async function post(action: string, body: Record<string, unknown> = {}) {
    const res = await fetch(`${base}/api/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    return { status: res.status, data }
  }

  try {
    // 1. Register, verify via local dev mailbox, onboard and load Home state.
    const reg = await post('register', { email, password: 'integration-password-1' })
    assert.equal(reg.status, 200)
    assert.equal(reg.data.sent, true)
    assert.deepEqual(Object.keys(reg.data).sort(), ['localMailbox', 'sent'])
    assert.ok(existsSync(mailFile))
    const { code } = JSON.parse(readFileSync(mailFile, 'utf8'))

    const ver = await post('verify', { email, code })
    assert.equal(ver.status, 200)
    assert.ok(ver.data.token)
    token = ver.data.token

    const onboard = await post('onboard', {
      name: `Int${Date.now().toString().slice(-6)}`,
      age: 25,
      experience: 'New',
      limited: false,
      goal: 'Build consistency',
      diet: 'Flexible',
      mode: 'Balanced',
      path: 'Shadow',
      wake: 8,
      sleep: 22,
      quietStart: 10,
      quietEnd: 16,
      zone: 'UTC',
      consent: true,
    })
    assert.equal(onboard.status, 200)
    assert.equal(onboard.data.n, 1)
    assert.equal(onboard.data.plan.exercise, 'Squat')
    assert.equal(onboard.data.plan.targets.Squat, 5)
    assert.equal(onboard.data.wallet.earned, 0)

    // 2. Request a camera ticket and submit a verified Squat set over target (8 / 5).
    const t0 = Date.now()
    const ticketRes = await post('ticket', { exercise: 'Squat' })
    assert.equal(ticketRes.status, 200)
    assert.ok(ticketRes.data.ticket)

    const frames = squatFrames(8)
    const lastTimestamp = frames.at(-1)![0]
    const waitMs = Math.max(0, lastTimestamp - 1300 - (Date.now() - t0))
    if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs))

    const finishReq = randomUUID()
    const finishRes = await post('finish', {
      day: 1,
      request: finishReq,
      exercise: 'Squat',
      ticket: ticketRes.data.ticket,
      effort: 'Easy',
      frames,
    })
    assert.equal(finishRes.status, 200)

    const saved = finishRes.data.day.sessions.at(-1)
    assert.equal(saved.verified, true)
    assert.equal(saved.count, 8)
    assert.equal(saved.target, 5)
    assert.equal(saved.receipt.record, true)
    assert.equal(saved.receipt.verifiedQuest, true)
    assert.equal(saved.receipt.xp, 18) // 8 rep XP + 10 quest XP
    assert.ok(saved.receipt.after > saved.receipt.before)
    assert.ok(saved.receipt.scoreAfter > saved.receipt.scoreBefore)
    assert.equal(finishRes.data.stats.xp, 18)
    assert.ok(finishRes.data.battles[0].progress > 0)
    assert.equal(finishRes.data.wallet.earned, 300) // ₹3 for Movement commitment
    assert.ok(finishRes.data.p.signals.some((s: { title: string }) => s.title === 'Personal record'))

    // 3. Replay the exact same finish request ID -> no double XP, sessions, or ledger credit.
    const replayRes = await post('finish', {
      day: 1,
      request: finishReq,
      exercise: 'Squat',
      ticket: ticketRes.data.ticket,
      effort: 'Easy',
      frames,
    })
    assert.equal(replayRes.status, 200)
    assert.equal(replayRes.data.day.sessions.length, 1)
    assert.equal(replayRes.data.stats.xp, 18)
    assert.equal(replayRes.data.wallet.earned, 300)

    // 4. Manual entry -> personal history only, no verified XP, rank or ledger credit.
    const manualRes = await post('manual', {
      day: 1,
      request: randomUUID(),
      exercise: 'Squat',
      effort: 'Steady',
      count: 20,
    })
    assert.equal(manualRes.status, 200)
    const manualSession = manualRes.data.day.sessions.at(-1)
    assert.equal(manualSession.verified, false)
    assert.equal(manualSession.count, 20)
    assert.equal(manualSession.receipt.xp, 0)
    assert.deepEqual(manualSession.receipt.gains, [])
    assert.equal(manualRes.data.stats.xp, 18)
    assert.equal(manualRes.data.wallet.earned, 300)

    // 5. Lost tracking camera finish -> unverified, zero count, zero XP.
    const lostTicket = await post('ticket', { exercise: 'Squat' })
    assert.equal(lostTicket.status, 200)
    const lostRes = await post('finish', {
      day: 1,
      request: randomUUID(),
      exercise: 'Squat',
      ticket: lostTicket.data.ticket,
      effort: 'Steady',
      frames: [
        [0, 180, 180, 20],
        [100, 175, 180, 15],
        [200, 170, 180, 10],
      ],
    })
    assert.equal(lostRes.status, 200)
    const lostSession = lostRes.data.day.sessions.at(-1)
    assert.equal(lostSession.verified, false)
    assert.equal(lostSession.count, 0)
    assert.equal(lostSession.receipt.xp, 0)

    // 6. Reload state -> persisted sessions, XP, boss readiness and ledger match.
    const reloadRes = await post('state', {})
    assert.equal(reloadRes.status, 200)
    assert.equal(reloadRes.data.day.sessions.length, 3)
    assert.equal(reloadRes.data.stats.xp, 18)
    assert.equal(reloadRes.data.wallet.earned, 300)
    assert.equal(reloadRes.data.battles[0].progress, finishRes.data.battles[0].progress)

    // Reusing an old camera ticket with a new request must not award a second session.
    assert.equal(
      (
        await post('finish', {
          day: 1,
          request: randomUUID(),
          exercise: 'Squat',
          ticket: ticketRes.data.ticket,
          effort: 'Easy',
          frames,
        })
      ).status,
      400,
    )
    const pending = await post('ticket', { exercise: 'Squat' })
    for (let i = 0; i < 5; i++) {
      const res = await post('practice', {
        day: 1,
        request: randomUUID(),
        exercise: 'Wall push-up',
        count: 5,
        effort: 'Steady',
      })
      assert.equal(res.status, 200)
      assert.equal(res.data.stats.xp, 18)
      assert.equal(res.data.wallet.earned, 300)
    }
    assert.equal((await post('ticket', { exercise: 'Squat' })).status, 400)
    assert.equal(
      (
        await post('finish', {
          day: 1,
          request: randomUUID(),
          exercise: 'Squat',
          ticket: pending.data.ticket,
          effort: 'Easy',
          frames,
        })
      ).status,
      400,
    )
    // 7. Adapted rest -> marks recovery, adds Recovery ledger credit, and blocks further tickets/manual logs.
    const restRes = await post('rest', { day: 1, request: randomUUID() })
    assert.equal(restRes.status, 200)
    assert.equal(restRes.data.day.recovery, true)
    assert.deepEqual(restRes.data.day.done.slice().sort(), [0, 3, 4, 5])
    assert.equal(restRes.data.wallet.earned, 600) // Movement + Recovery
    assert.ok(restRes.data.battles[0].progress > reloadRes.data.battles[0].progress)

    const blockedTicket = await post('ticket', { exercise: 'Squat' })
    assert.equal(blockedTicket.status, 400)
    assert.match(blockedTicket.data.error, /Recovery day/)

    const blockedManual = await post('manual', {
      day: 1,
      request: randomUUID(),
      exercise: 'Squat',
      effort: 'Easy',
      count: 5,
    })
    assert.equal(blockedManual.status, 400)

    const firstToken = token
    const login = await post('login', { email, password: 'integration-password-1' })
    token = login.data.token
    assert.equal((await post('revokeOthers')).status, 200)
    token = firstToken
    assert.equal((await post('state')).status, 401)
    token = login.data.token
    // Clean up test account.
    const delRes = await post('delete', { confirm: 'DELETE' })
    assert.equal(delRes.status, 200)
    assert.equal(delRes.data.deleted, true)
  } finally {
    child.kill()
    if (existsSync(mailFile)) unlinkSync(mailFile)
  }
})

test('HTTP recovery blocks a first ticket and account throttling returns a retry time', async () => {
  const port = await freePort()
  const child = await startServer(port)
  const email = randomUUID() + '@example.invalid'
  const path = root + '.dev/mail/' + createHash('sha256').update(email).digest('hex') + '.json'
  let token = ''
  async function call(action: string, body: Record<string, unknown>) {
    return fetch('http://127.0.0.1:' + port + '/api/' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    })
  }
  try {
    const password = 'integration-password-2'
    assert.equal((await call('register', { email, password })).status, 200)
    const { code } = JSON.parse(readFileSync(path, 'utf8'))
    token = (await (await call('verify', { email, code })).json()).token
    assert.equal(
      (
        await call('onboard', {
          name: 'RecoverTest',
          age: 24,
          experience: 'New',
          limited: false,
          goal: 'Consistency',
          diet: 'Flexible',
          mode: 'Balanced',
          path: 'Shadow',
          wake: 8,
          sleep: 21,
          quietStart: 10,
          quietEnd: 16,
          zone: 'UTC',
          consent: true,
        })
      ).status,
      200,
    )
    assert.equal((await call('rest', { request: randomUUID(), day: 1 })).status, 200)
    const ticket = await call('ticket', { exercise: 'Squat' })
    assert.equal(ticket.status, 400)
    assert.match((await ticket.json()).error, /Recovery day/)
    for (let i = 0; i < 8; i++) assert.equal((await call('verify', { email, code })).status, 400)
    const blocked = await call('verify', { email: email.toUpperCase(), code })
    assert.equal(blocked.status, 429)
    assert.equal(blocked.headers.get('retry-after'), '60')
  } finally {
    child.kill()
    if (existsSync(path)) unlinkSync(path)
  }
})
