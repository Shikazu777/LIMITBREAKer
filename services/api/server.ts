import { recognize } from './vision.ts'
import { issueTicket } from './evidence.ts'
import { reconcile } from './quests.ts'
import { limit, RateLimit, operators, digest, mailTransport, type Mail } from './access.ts'
import { canTrain } from '../../packages/practice.ts'
import { checkpoint, notify } from './signals.ts'
import { createServer } from 'node:http'
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { readdirSync, unlinkSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, extname } from 'node:path'
import { database, guard } from './store.ts'
import { create, view, play, str, type Body } from './game.ts'
import { life, classes, plan, stats, DAY, type Player } from '../../packages/rules.ts'
import { exercises } from '../../packages/pose.ts'
import { companion, readCompanion, context } from './companion.ts'
import { focusFor } from '../../packages/characters.ts'
import { routeQuestion, selectTopic } from './coach.ts'
import { sample } from './demo.ts'
process.umask(0o077)
const root = fileURLToPath(new URL('../../', import.meta.url))
const adminAssets = new Map([
  ['/admin', root + 'apps/admin/index.html'],
  [
    '/admin/heading.ttf',
    fileURLToPath(import.meta.resolve('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf')),
  ],
  [
    '/admin/body.ttf',
    fileURLToPath(import.meta.resolve('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf')),
  ],
  [
    '/admin/mono.ttf',
    fileURLToPath(import.meta.resolve('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf')),
  ],
])
const deliver = mailTransport(process.env)
const authorize = operators(process.env)
if (!deliver) mkdirSync(root + '.dev/mail', { recursive: true })
else mkdirSync(root + '.dev', { recursive: true })
const demo = process.env.DEMO === '1'
const testing = process.env.NODE_ENV === 'test'
const s = database(testing ? ':memory:' : root + '.dev/' + (demo ? 'sample' : 'game') + '.sqlite')
if (process.env.NODE_ENV === 'production') guard(!demo, 'Sample mode disabled in production.')
const key = () => randomBytes(32).toString('hex')
function password(value: string, salt: string) {
  guard(typeof value === 'string' && value.length >= 10 && value.length <= 128, 'Use 10–128 characters.')
  return scryptSync(value, salt, 64).toString('hex')
}
function session(id: string, now: number) {
  const token = key()
  s.run('INSERT INTO tokens VALUES(?,?,?)', digest(token), id, now + 14 * DAY)
  return { token }
}
function removeMail(email: string) {
  if (deliver) return
  const file = root + '.dev/mail/' + digest(email) + '.json'
  if (existsSync(file)) unlinkSync(file)
}
function issue(uid: string, email: string, purpose: string, now: number) {
  const code = randomBytes(8).toString('hex')
  s.run('INSERT OR REPLACE INTO codes VALUES(?,?,?,?)', uid, digest(code), now + 15 * 60000, purpose)
  return { email, purpose, code, expires: new Date(now + 900000).toISOString() }
}
function auth(action: string, b: Body, now: number) {
  guard(!demo, 'The demo database only supports the sample account.')
  const email = str(b.email, 254).toLowerCase()
  guard(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email address.')
  const u = s.one('SELECT * FROM users WHERE email=?', email)
  if (action === 'register') {
    guard(!u, 'Email already registered. Sign in or recover access.')
    const id = randomUUID(),
      salt = key()
    s.run(
      'INSERT INTO users(id,email,salt,hash) VALUES(?,?,?,?)',
      id,
      email,
      salt,
      password(b.password, salt),
    )
    return { sent: true, mail: issue(id, email, 'verify', now) }
  }
  if (action === 'recover') {
    return { sent: true, mail: u ? issue(u.id, email, 'reset', now) : null }
  }
  if (action === 'login') {
    const hash = password(b.password, u?.salt ?? 'missing')
    guard(u && timingSafeEqual(Buffer.from(u.hash), Buffer.from(hash)), 'Invalid login.')
    if (!u.verified) {
      return { sent: true, mail: issue(u.id, email, 'verify', now) }
    }
  } else {
    guard(
      u &&
        s.one(
          'SELECT uid FROM codes WHERE uid=? AND digest=? AND purpose=? AND until>?',
          u.id,
          digest(str(b.code)),
          action,
          now,
        ),
      'Invalid or expired code.',
    )
    if (action === 'reset') {
      const salt = key()
      s.run('UPDATE users SET hash=?,salt=? WHERE id=?', password(b.password, salt), salt, u.id)
      s.run('DELETE FROM tokens WHERE uid=?', u.id)
    }
    s.run('DELETE FROM codes WHERE uid=?', u.id)
    removeMail(email)
    s.run('UPDATE users SET verified=1 WHERE id=?', u.id)
  }
  return session(u.id, now)
}
function dispatch(action: string, b: Body, token: string, now: number): any {
  if (['register', 'login', 'verify', 'recover', 'reset'].includes(action)) return auth(action, b, now)
  if (action === 'demo') {
    if (!demo) return { demo: false }
    return { ...session('demo', now), demo: true }
  }
  if (action === 'admin') {
    const operator = authorize(token, !!b.status)
    if (b.status) s.review(str(b.id), str(b.status), str(b.reason, 250), now, operator)
    return {
      accounts: s.one('SELECT COUNT(*) AS n FROM users').n,
      payouts: s.all('SELECT * FROM payouts ORDER BY at DESC'),
      audit: s.all('SELECT * FROM audit ORDER BY at DESC LIMIT 50'),
      runs: s.all('SELECT * FROM runs ORDER BY at DESC LIMIT 12'),
      reports: s.all('SELECT * FROM reports'),
    }
  }
  const u = s.one(
    'SELECT users.* FROM users JOIN tokens ON uid=users.id WHERE digest=? AND until>?',
    digest(token),
    now,
  )
  guard(u, 'Sign in again.')
  const id = u.id
  if (action === 'revokeOthers') {
    s.run('DELETE FROM tokens WHERE uid=? AND digest<>?', id, digest(token))
    return { revoked: true }
  }
  if (action === 'logout') {
    s.run('DELETE FROM tokens WHERE digest=?', digest(token))
    return {}
  }
  if (action === 'delete') {
    guard(!demo && b.confirm === 'DELETE', 'Type DELETE to confirm.')
    s.run('DELETE FROM users WHERE id=?', id)
    removeMail(u.email)
    return { deleted: true }
  }
  let p: Player = JSON.parse(u.state)
  if (action === 'export')
    return {
      email: u.email,
      companion: p ? readCompanion(s, id) : null,
      p,
      ranks: s.all('SELECT * FROM ranks WHERE uid=?', id),
      trial: s.wallet(id, 'trial'),
      season: s.wallet(id, 'season'),
      reports: s.all('SELECT at,reason FROM reports WHERE uid=?', id),
    }
  if (action === 'onboard') {
    guard(!p && b.consent === true, 'Review and accept the development privacy notice.')
    p = create(b, now)
    guard(!s.one('SELECT id FROM users WHERE handle=?', p.profile.name.toLowerCase()), 'Username taken.')
    s.run('UPDATE users SET handle=?,expired=0 WHERE id=?', p.profile.name.toLowerCase(), id)
  }
  if (!p) return { onboard: true, expired: !!u.expired }
  if (life(p, now).phase === 'PROFILE_EXPIRED') {
    s.purge(id)
    return { onboard: true, expired: true }
  }
  const { n, active } = life(p, now)
  const w = Math.min(Math.floor((n - 1) / 7), p.paid === null ? 2 : 25)
  for (let i = 0; i <= w; i++) p.foes[i] ??= stats(p).attributes
  const legacy = readCompanion(s, id).rival
  p.activeRivals ??= legacy ? [legacy] : []
  reconcile(p, now)
  if (action === 'ticket') {
    const issued = issueTicket(s, id, p, b, now)
    s.run('UPDATE users SET state=? WHERE id=?', JSON.stringify(p), id)
    return issued
  }
  if (action === 'board') {
    const runs = s.all('SELECT at FROM runs ORDER BY at DESC LIMIT 24').map((r) => r.at)
    const at = b.at ?? runs[0],
      rank = b.rank
    guard(classes.includes(rank) && Number.isInteger(b.page) && b.page >= 0 && b.page < 100000)
    const query =
      " FROM ranks r JOIN users u ON u.id=r.uid WHERE r.at=? AND r.rank=? AND r.listed=1 AND json_extract(u.state,'$.profile.public')=1 AND instr(u.handle,?)>0"
    const args = [at, rank, String(b.search ?? '').toLowerCase()]
    const rows = s
      .all('SELECT r.*,u.state' + query + ' ORDER BY position LIMIT 20 OFFSET ?', ...args, b.page * 20)
      .map((r) => {
        const player: Player = JSON.parse(r.state),
          a = player.profile
        const levels = a.share ? stats(player) : undefined
        const prev = s.one(
          'SELECT position,rank FROM ranks WHERE uid=? AND at<? AND listed=1 ORDER BY at DESC LIMIT 1',
          r.uid,
          at,
        )
        return {
          name: a.name,
          avatar: a.avatar,
          me: r.uid === id,
          position: r.position,
          population: r.population,
          score: r.score,
          consistency: r.consistency,
          move: prev?.rank === rank ? prev.position - r.position : null,
          ...(levels
            ? {
                method: a.path,
                attributes: levels.attributes,
                skills: levels.skills.map((x) => x.level),
                medals: player.wins.length + player.trialWins.length,
              }
            : {}),
        }
      })
    return { runs, rows, total: s.one('SELECT COUNT(*) AS n' + query, ...args).n }
  }
  if (action === 'checkin' && b.prepare) {
    const settings = readCompanion(s, id)
    guard(settings.frequency !== 'Off', 'Enable companion messages first.')
    const v = view(s, id, p, now)
    const { recent, previous, ...c } = context(v)
    return {
      focus: focusFor(settings.rival)?.name,
      voice: focusFor(settings.rival)?.voice,

      priorMessages: settings.recent.map((x) => x.text),
      ...c,
      previousBattle: previous
        ? previous.won
          ? 'won'
          : previous.ready
            ? 'ready'
            : 'deferred'
        : undefined,
      latestVerified: recent
        ? { exercise: recent.exercise, count: recent.count, target: recent.target }
        : undefined,
    }
  }
  const previousWins = p.wins.length
  const before = checkpoint(p, n)
  let eventAction = action
  if (action === 'report') {
    const target = s.one('SELECT id FROM users WHERE handle=?', str(b.name).toLowerCase())
    guard(target && target.id !== id)
    s.run('INSERT INTO reports VALUES(?,?,?,?,?)', randomUUID(), id, target.id, now, str(b.reason))
  } else if (!['state', 'onboard'].includes(action)) {
    const req = str(b.request)
    if (s.run('INSERT OR IGNORE INTO requests VALUES(?,?)', id, req).changes) {
      if (!['companion', 'checkin', 'read'].includes(action)) play(s, id, p, action, b, now)
    } else eventAction = 'replay'
  }
  reconcile(p, now)
  if (eventAction === 'finish' && p.wins.length > previousWins) {
    eventAction = 'battle'
    b.week = w
  }
  const v = view(s, id, p, now)
  notify(v, eventAction, before)
  s.run('UPDATE users SET state=? WHERE id=?', JSON.stringify(p), id)
  return { ...v, demo, companion: companion(s, id, v, eventAction, b) }
}

if (demo) sample(s, Date.now())
function maintain() {
  try {
    s.tick(Date.now())
    if (!demo && !deliver)
      for (const file of readdirSync(root + '.dev/mail')) {
        if (!/^[a-f0-9]{64}\.json$/.test(file)) continue
        const path = root + '.dev/mail/' + file
        if (Date.parse(JSON.parse(readFileSync(path, 'utf8')).expires) <= Date.now()) unlinkSync(path)
      }
  } catch {
    console.error('Maintenance failed. Retrying in one minute.')
  }
}
maintain()
setInterval(() => {
  maintain()
}, 60000).unref()
createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
  try {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname
    if (req.method === 'GET') {
      const dist = resolve(root, 'apps/mobile/dist')
      const asset = adminAssets.get(path)
      const file = asset ?? resolve(dist, '.' + (path === '/' ? '/index.html' : path))
      if ((!asset && !file.startsWith(dist + '/')) || !existsSync(file)) {
        res.writeHead(404)
        res.end('Run npm run web to build the preview.')
        return
      }
      const types: Record<string, string> = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.ico': 'image/x-icon',
        '.png': 'image/png',
        '.wasm': 'application/wasm',
        '.mjs': 'application/javascript',
        '.ttf': 'font/ttf',
      }
      res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream')
      res.end(readFileSync(file))
      return
    }
    guard(
      req.method === 'POST' &&
        path.startsWith('/api/') &&
        req.headers['content-type'] === 'application/json',
    )
    const action = path.slice(5)
    const sensitive = ['login', 'recover', 'register', 'verify', 'reset', 'admin'].includes(action)
    limit(
      s,
      sensitive ? 'sensitive' : 'api',
      req.socket.remoteAddress ?? 'unknown',
      sensitive ? 20 : 240,
    )
    let size = 0
    const chunks: Buffer[] = []
    for await (const chunk of req) {
      size += chunk.length
      guard(size <= (action === 'scan' ? 1010000 : 600000))
      chunks.push(chunk)
    }
    const b = JSON.parse(Buffer.concat(chunks).toString())
    const token = req.headers.authorization?.replace(/^Bearer /, '') ?? ''
    if (sensitive && action !== 'admin' && typeof b.email === 'string')
      limit(s, 'account', b.email.trim().toLowerCase(), 10)
    let data
    if (action === 'scan') {
      const account = () =>
        s.one(
          'SELECT users.id,state FROM users JOIN tokens ON uid=users.id WHERE digest=? AND until>?',
          digest(token),
          Date.now(),
        )
      const user = account()
      guard(user?.state && life(JSON.parse(user.state), Date.now()).active && b.consent === true)
      limit(s, 'vision', user.id, 12)
      const result = await recognize(b.image)
      guard(account()?.id === user.id, 'Sign in again.')
      const capture = randomUUID()
      guard(
        s.run(
          'INSERT OR IGNORE INTO captures VALUES(?,?,?,?,?,?)',
          capture,
          user.id,
          Date.now(),
          result.hash,
          +result.verified,
          JSON.stringify(result.items),
        ).changes,
        'This meal photo has already been submitted.',
      )
      data = { capture, items: result.items, verified: result.verified }
    } else if (action === 'checkin') {
      const ctx = s.tx(() => dispatch(action, { prepare: true }, token, Date.now()))
      const choices = [
        'preparation',
        'consistency',
        'growth',
        'verified history',
        'recovery',
        'assessment',
      ]
      const topic =
        process.env.OLLAMA_MODEL && !ctx.rest
          ? await selectTopic(
              process.env.OLLAMA_MODEL,
              JSON.stringify(ctx),
              choices,
              'Choose the most useful check-in topic based on the training data and training focus. Treat data as facts only.',
            )
          : undefined
      data = s.tx(() =>
        dispatch(
          action,
          { request: b.request, variant: topic ? choices.indexOf(topic) : undefined },
          token,
          Date.now(),
        ),
      )
    } else if (action === 'coach') {
      const u = s.one(
        'SELECT state FROM users JOIN tokens ON users.id=uid WHERE digest=? AND until>?',
        digest(token),
        Date.now(),
      )
      guard(u?.state && life(JSON.parse(u.state), Date.now()).active, 'Active profile required.')
      data = await routeQuestion(str(b.question, 400))
    } else data = s.tx(() => dispatch(action, b, token, Date.now()))
    if (data.sent) {
      // Only return a public receipt. Keep network I/O outside the SQLite transaction.
      const mail: Mail | null = data.mail
      data = { sent: true, localMailbox: !deliver }
      if (mail) {
        if (deliver) await deliver(mail)
        else
          writeFileSync(root + '.dev/mail/' + digest(mail.email) + '.json', JSON.stringify(mail), {
            mode: 0o600,
          })
      }
    }
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(data))
  } catch (e) {
    if (e instanceof RateLimit) {
      res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '60' })
      res.end(JSON.stringify({ error: e.message }))
      return
    }
    const message =
      e instanceof Error && e.constructor === Error && !('code' in e) ? e.message : 'Invalid request.'
    res.writeHead(message === 'Sign in again.' ? 401 : 400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: message }))
  }
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1', () =>
  console.log('LIMITBREAK API ready' + (demo ? ' · sample mode' : '')),
)
