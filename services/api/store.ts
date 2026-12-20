import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { assess, cutoff, life, type Player, DAY } from '../../packages/rules.ts'
export function guard(ok: unknown, message = 'Check your input.'): asserts ok {
  if (!ok) throw new Error(message)
}
export function database(path: string) {
  const db = new DatabaseSync(path)
  db.exec(`
 PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS limits(bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,until INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,hash TEXT,salt TEXT,verified INTEGER DEFAULT 0,expired INTEGER DEFAULT 0,handle TEXT UNIQUE,state TEXT);
 CREATE TABLE IF NOT EXISTS companions(uid TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE,settings TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS codes(uid TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE,digest TEXT,until INTEGER,purpose TEXT);
 CREATE TABLE IF NOT EXISTS tokens(digest TEXT PRIMARY KEY,uid TEXT REFERENCES users ON DELETE CASCADE,until INTEGER);
 CREATE TABLE IF NOT EXISTS tickets(id TEXT PRIMARY KEY,uid TEXT REFERENCES users ON DELETE CASCADE,at INTEGER,exercise TEXT,day INTEGER,used INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS captures(id TEXT PRIMARY KEY,uid TEXT REFERENCES users ON DELETE CASCADE,at INTEGER,hash TEXT,verified INTEGER,results TEXT,UNIQUE(uid,hash));
 CREATE TABLE IF NOT EXISTS scopes(ticket TEXT PRIMARY KEY REFERENCES tickets ON DELETE CASCADE,scope TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS evidence(uid TEXT REFERENCES users ON DELETE CASCADE,kind TEXT,hash TEXT,at INTEGER,PRIMARY KEY(uid,kind,hash));
 CREATE TABLE IF NOT EXISTS fees(payout TEXT PRIMARY KEY REFERENCES payouts,amount INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS requests(uid TEXT REFERENCES users ON DELETE CASCADE,id TEXT,PRIMARY KEY(uid,id));
 CREATE TABLE IF NOT EXISTS runs(at INTEGER PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS ranks(uid TEXT REFERENCES users ON DELETE CASCADE,at INTEGER REFERENCES runs,rank TEXT,position INTEGER,population INTEGER,score INTEGER,consistency INTEGER,listed INTEGER,PRIMARY KEY(uid,at));
 CREATE INDEX IF NOT EXISTS board ON ranks(at,rank,listed,position);
 CREATE TABLE IF NOT EXISTS ledger(id TEXT PRIMARY KEY,uid TEXT,program TEXT,ref TEXT,source TEXT,destination TEXT,amount INTEGER CHECK(amount>0 AND typeof(amount)='integer'),at INTEGER,UNIQUE(uid,program,ref));
 CREATE TRIGGER IF NOT EXISTS immutable BEFORE UPDATE ON ledger BEGIN SELECT RAISE(ABORT,'Immutable'); END;
 CREATE TRIGGER IF NOT EXISTS undeletable BEFORE DELETE ON ledger BEGIN SELECT RAISE(ABORT,'Immutable'); END;
 CREATE TABLE IF NOT EXISTS payouts(id TEXT PRIMARY KEY,uid TEXT,amount INTEGER,status TEXT,at INTEGER,reason TEXT);
 CREATE TABLE IF NOT EXISTS audit(id TEXT PRIMARY KEY,at INTEGER,action TEXT,ref TEXT,reason TEXT);
 CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'Immutable'); END;
 CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'Immutable'); END;
 CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY,uid TEXT REFERENCES users ON DELETE CASCADE,target TEXT REFERENCES users ON DELETE CASCADE,at INTEGER,reason TEXT);
 `)
  const all = (sql: string, ...args: SQLInputValue[]) =>
    db.prepare(sql).all(...args) as Record<string, any>[]
  const one = (sql: string, ...args: SQLInputValue[]) => all(sql, ...args)[0]
  const run = (sql: string, ...args: SQLInputValue[]) => db.prepare(sql).run(...args)
  function tx<T>(fn: () => T) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = fn()
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  function post(
    uid: string,
    program: string,
    ref: string,
    src: string,
    dst: string,
    amount: number,
    now: number,
  ) {
    run(
      'INSERT INTO ledger VALUES(?,?,?,?,?,?,?,?)',
      randomUUID(),
      uid,
      program,
      ref,
      src,
      dst,
      amount,
      now,
    )
  }
  function wallet(uid: string, program: string) {
    const entries = all(
      'SELECT * FROM ledger WHERE uid=? AND program=? ORDER BY at DESC,rowid DESC',
      uid,
      program,
    )
    const balance = (account: string) =>
      entries.reduce(
        (n, r) => n + (r.destination === account ? r.amount : 0) - (r.source === account ? r.amount : 0),
        0,
      )
    return {
      entries,
      available: balance('Available'),
      reserved: balance('Reserved'),
      paid: balance('Paid'),
      earned: 0 - balance('Budget'),
      payouts: all(
        'SELECT payouts.*, COALESCE(fees.amount,0) AS fee FROM payouts LEFT JOIN fees ON payout=payouts.id WHERE uid=? ORDER BY at DESC',
        uid,
      ),
    }
  }
  function earn(uid: string, program: string, ref: string, amount: number, now: number) {
    if (one('SELECT id FROM ledger WHERE uid=? AND program=? AND ref=?', uid, program, ref)) return
    guard(
      wallet(uid, program).earned + amount <= (program === 'trial' ? 34200 : 300000),
      'Programme limit reached.',
    )
    post(uid, program, ref, 'Budget', 'Available', amount, now)
  }
  function withdraw(uid: string, now: number, ended: boolean, fee = 0) {
    const amount = wallet(uid, 'season').available
    guard(amount >= 50000 && fee >= 0 && fee < amount, 'Minimum balance is ₹500.')
    const id = randomUUID()
    post(uid, 'season', id, 'Available', 'Reserved', amount, now)
    run("INSERT INTO payouts VALUES(?,?,?,'Requested',?,'')", id, uid, amount, now)
    run('INSERT INTO fees VALUES(?,?)', id, fee)
  }
  function review(id: string, status: string, reason: string, now: number, operator = 'local') {
    const allowed: Record<string, string[]> = {
      Requested: ['Under review'],
      'Under review': ['Approved', 'Rejected'],
      Approved: ['Processing'],
      Processing: ['Paid', 'Failed'],
      Paid: ['Reversed'],
    }
    const p = one('SELECT * FROM payouts WHERE id=?', id)
    guard(
      p && allowed[p.status]?.includes(status) && reason.trim().length >= 3,
      'Invalid transition or missing reason.',
    )
    if (['Rejected', 'Failed', 'Paid', 'Reversed'].includes(status))
      post(
        p.uid,
        'season',
        id + status,
        status === 'Reversed' ? 'Paid' : 'Reserved',
        status === 'Paid' ? 'Paid' : 'Available',
        p.amount,
        now,
      )
    run('UPDATE payouts SET status=?,reason=? WHERE id=?', status, reason, id)
    run(
      'INSERT INTO audit VALUES(?,?,?,?,?)',
      randomUUID(),
      now,
      status,
      id,
      '[' + operator + '] ' + reason,
    )
  }
  function publish(at: number) {
    if (one('SELECT at FROM runs WHERE at=?', at)) return
    const rows = all('SELECT id,state FROM users WHERE state IS NOT NULL')
      .map(({ id, state }) => {
        const p: Player = JSON.parse(state)
        return { id, listed: p.profile.public, ...assess(p, cutoff(at, -1), at) }
      })
      .filter((v) => v.eligible)
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.consistency - a.consistency ||
          b.gain - a.gain ||
          b.quality - a.quality ||
          a.id.localeCompare(b.id),
      )
    run('INSERT INTO runs VALUES(?)', at)
    const totals = new Map<string, number>(),
      seen = new Map<string, number>()
    for (const r of rows) if (r.listed) totals.set(r.rank, (totals.get(r.rank) ?? 0) + 1)
    for (const r of rows) {
      const pos = r.listed ? (seen.get(r.rank) ?? 0) + 1 : null
      if (pos) seen.set(r.rank, pos)
      run(
        'INSERT INTO ranks VALUES(?,?,?,?,?,?,?,?)',
        r.id,
        at,
        r.rank,
        pos,
        totals.get(r.rank) ?? 0,
        r.score,
        r.consistency,
        +r.listed,
      )
    }
  }
  function purge(id: string) {
    for (const table of ['tickets', 'captures', 'evidence', 'ranks', 'requests', 'companions'])
      run('DELETE FROM ' + table + ' WHERE uid=?', id)
    run('DELETE FROM reports WHERE uid=? OR target=?', id, id)
    run('UPDATE users SET state=NULL,handle=NULL,expired=1 WHERE id=?', id)
  }
  function tick(now: number) {
    tx(() => {
      run('DELETE FROM limits WHERE until<=?', now)
      run('DELETE FROM codes WHERE until<=?', now)
      run('DELETE FROM tokens WHERE until<=?', now)
      run('DELETE FROM tickets WHERE at<?', now - DAY)
      for (const { id, state } of all('SELECT id,state FROM users WHERE state IS NOT NULL')) {
        if (life(JSON.parse(state), now).phase === 'PROFILE_EXPIRED') purge(id)
      }
      const last = one('SELECT MAX(at) AS at FROM runs').at
      for (let at = last ? cutoff(last, 1) : cutoff(now); at <= now; at = cutoff(at, 1)) publish(at)
    })
  }
  return { db, tx, one, run, all, earn, withdraw, wallet, review, tick, purge }
}
export type Store = ReturnType<typeof database>
