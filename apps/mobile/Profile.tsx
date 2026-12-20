import { ChevronRight } from 'lucide-react-native'
import React, { useState } from 'react'
import { Platform, Switch, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { MessageBox } from './Character'
import type { Props } from './client'
import { api } from './client'
import { checkDeviceCache, clearReminders, hours, reminders, share, vault } from './device'
import { guide } from './guide'
import { Inbox } from './System'
import { radius, surface } from './theme'
import {
  Avatar,
  Bar,
  Btn,
  Card,
  Dot,
  Field,
  Head,
  Item,
  Label,
  Metrics,
  Note,
  Sections,
  T,
  Tap,
  Title,
  between,
  black,
  border,
  center,
  gray,
  line,
  row,
  usePageHeight,
  useTheme,
  white,
} from './ui'
export function Profile({ s, go }: Props) {
  const { accent: cyan } = useTheme()
  const page = usePageHeight(s.demo)
  const a = s.p.profile,
    own = s.history[0]
  const links = [
    ['Training Method', a.method ?? 'Calisthenics', 'Edit'],
    ['Public Leaderboard', a.public ? 'On' : 'Off', 'Privacy'],
    ['System coaching', '', 'Coaching'],
    ['Progress photos', '', 'Photos'],
    ['Data & Privacy', '', 'Privacy'],
    ['Account & Subscription', '', 'Account'],
  ]
  return (
    <>
      <View style={{ gap: 14, minHeight: page, justifyContent: 'space-between' }}>
        <View style={{ ...center, gap: 15, paddingTop: 4 }}>
          <View
            style={{ ...center, backgroundColor: '#1C303C', width: 88, height: 88, borderRadius: 50 }}
          >
            <Svg viewBox="0 0 64 64" width={60} height={60} accessibilityLabel="Player avatar">
              <Circle cx={32} cy={32} r={28} fill="#16232E" stroke="#101016" strokeWidth={4} />
              <Path fill="#3185A9" d="M12 49A26 26 0 0 1 45 9L32 32V58A26 26 0 0 1 12 49" />
              <Path
                fill="#101016"
                d="M10 50Q13 46 21 43L19 39L24 37Q18 29 22 20Q25 14 32 14Q40 14 42 22Q44 31 40 37L45 39L43 43Q50 45 54 50Q47 61 32 61V52Q20 51 15 55Z"
              />
              <Path
                fill="#1C303C"
                d="M24 28L32 31L40 28L39 33L37 35V40Q35 47 29 43L25 38Q31 43 34 40V37Q26 37 24 28"
              />
            </Svg>
          </View>
          <Head size={27} style={{ textAlign: 'center' }}>
            {a.name}
          </Head>
          <Tap
            label="View stats"
            style={{
              ...center,
              gap: 2,
              paddingHorizontal: 17,
              paddingVertical: 8,
              borderRadius: 30,
              backgroundColor: surface,
              borderColor: border,
              borderWidth: 1,
            }}
            on={() => go('Progress')}
          >
            <View style={row}>
              <Dot />
              <T bold size={14}>
                {own ? own.rank + '-Class' + (own.listed ? ' • #' + own.position : '') : 'Unplaced'}
              </T>
            </View>
            <T color={gray} size={11}>
              {own?.listed && own.population
                ? 'Top ' + Math.ceil((1000 * own.position) / own.population) / 10 + '% in class'
                : own
                  ? 'Private'
                  : 'Assessment on the 13th'}
            </T>
          </Tap>
        </View>
        <Metrics
          items={[
            [own ? 'Score' : 'Estimate', own?.score ?? s.estimate.score],
            ['Consistency', (own?.consistency ?? s.estimate.consistency) + '%'],
            ['Level', s.stats.level],
          ]}
        />
        <Card style={{ padding: 0, gap: 0 }}>
          {links.map(([label, value, route], i) => (
            <Tap
              key={label}
              label={label}
              on={() => go(route)}
              style={{
                ...row,
                ...(i ? line : {}),
                minHeight: Math.max(48, page * 0.086),
                paddingVertical: 10,
                paddingHorizontal: 13,
              }}
            >
              <T bold size={14} style={{ flex: 1 }}>
                {label}
              </T>
              {!!value && (
                <T bold size={14} style={{ maxWidth: '43%', textAlign: 'right' }} color={cyan}>
                  {value}
                </T>
              )}
              <ChevronRight size={17} color={gray} />
            </Tap>
          ))}
        </Card>
      </View>
      <Card>
        <Title>{a.goal}</Title>
        {a.assessment && (
          <>
            <T>
              {a.assessment.units === 'Imperial'
                ? Math.round(a.assessment.height / 2.54) +
                  ' in · ' +
                  Math.round(a.assessment.weight * 2.20462) +
                  ' → ' +
                  Math.round(a.assessment.target * 2.20462) +
                  ' lb'
                : Math.round(a.assessment.height) +
                  ' cm · ' +
                  a.assessment.weight.toFixed(1) +
                  ' → ' +
                  a.assessment.target.toFixed(1) +
                  ' kg'}
            </T>
            <Note>
              {a.assessment.experience} · {a.assessment.gear.join(', ')} · {a.wake}:00–{a.sleep}:00
            </Note>
          </>
        )}
        <Note>
          Gym access · {a.assessment?.gear.filter((x) => x.includes('gym')).join(', ') || 'None'}
        </Note>
        <T>
          Active rivals ·{' '}
          {s.p.activeRivals
            ?.map(
              (id) =>
                guide[id as keyof typeof guide]?.name ?? s.p.custom?.find((x) => x.id === id)?.name,
            )
            .join(', ') || 'None'}
        </T>
        <T>{s.plan.rest ? 'Recovery' : s.plan.exercise + ' × ' + s.plan.targets[s.plan.exercise]}</T>
        {(s.p.assessments ?? [])
          .slice(-4)
          .reverse()
          .map((x) => (
            <Note key={x.at}>
              {new Date(x.at).toLocaleDateString()} · {x.weight.toFixed(1)} kg · {x.method}
            </Note>
          ))}
        <Btn ghost on={() => go('Edit')}>
          Edit assessment
        </Btn>
      </Card>
      <Card style={{ gap: 0, paddingVertical: 1 }}>
        {[
          ['Rivals', 'Rivals'],
          ['Progression', 'Progress'],
          ['Training history', 'Records'],
          ['Nutrition', 'Meals'],
          ['Coach', 'Coach'],
          ['Notifications', 'Reminders'],
          ['Rewards', 'Rewards'],
        ].map(([name, route]) => (
          <Item key={route} name={name} on={() => go(route)} />
        ))}
      </Card>
      {!s.p.paid && <Note>Export before day 29. Unsubscribed trial profiles are then deleted.</Note>}
    </>
  )
}
export function Account({ s, go, run, save }: Props) {
  const a = s.p.profile
  const [checked, markChecked] = useState(false)
  const [revoked, setRevoked] = useState(false)
  const [conflicts, C] = useState<any[]>([])
  React.useEffect(() => {
    vault('conflicts').then((v) => C(v ?? []))
  }, [])
  return (
    <>
      <View style={{ ...center, gap: 8 }}>
        <Label>Player profile</Label>
        <Title>{a.name}</Title>
        <Note>
          {a.path} · Level {s.stats.level} · Day {s.n}
        </Note>
      </View>
      <Card>
        <T>{s.phase.replaceAll('_', ' ')}</T>
        <Note>{a.goal}</Note>
        {!s.p.paid && <Note>Export before day 29. Unsubscribed trial profiles are then deleted.</Note>}
      </Card>
      <Card style={{ gap: 0 }}>
        <Item name="Export my data" on={() => run(async () => share(await api('export')))} />
      </Card>
      <Btn
        on={() =>
          save('state')
            .then(() => vault('conflicts'))
            .then((list) => C(list ?? []))
        }
      >
        Sync and refresh
      </Btn>
      {Platform.OS !== 'web' && (
        <Btn
          ghost
          on={() =>
            run(async () => {
              markChecked(false)
              await checkDeviceCache()
              markChecked(true)
            })
          }
        >
          {checked ? 'Encrypted cache verified' : 'Check encrypted cache'}
        </Btn>
      )}
      {!!conflicts.length && (
        <Card>
          <Title>Sync conflicts</Title>
          {conflicts.map(({ action, body, reason }, i) => (
            <Note key={i}>
              Day {body.day} · {action} · {reason}
            </Note>
          ))}
          <Btn ghost on={() => run(async () => share(conflicts))}>
            Export rejected entries
          </Btn>
          <Btn
            ghost
            on={() =>
              run(async () => {
                await vault('conflicts', [])
                C([])
              })
            }
          >
            Dismiss rejected entries
          </Btn>
        </Card>
      )}
      {!s.demo && (
        <>
          <Btn
            ghost
            on={() =>
              run(async () => {
                await api('revokeOthers')
                setRevoked(true)
              })
            }
          >
            Sign out other devices
          </Btn>
          {revoked && <Note>Other sessions will require sign-in when they reconnect.</Note>}
          <Btn ghost on={() => save('logout')}>
            Sign out
          </Btn>
          <Btn ghost on={() => go('Delete account')}>
            Delete account
          </Btn>
        </>
      )}
      <Note>Local development · Simulations only. Sign-out clears pending logs from this device.</Note>
    </>
  )
}
export function Privacy({ s, save }: Props) {
  const { accent } = useTheme()
  const a = s.p.profile
  const [pub, P] = useState(a.public),
    [share, S] = useState(a.share),
    [research, R] = useState(a.research),
    [avatar, A] = useState(a.avatar)
  return (
    <>
      <Card>
        <Title>Public preview</Title>
        <View style={row}>
          {[0, 1].map((x) => (
            <Tap
              label={'Avatar ' + (x + 1)}
              key={x}
              on={() => A(x)}
              style={{
                borderWidth: 2,
                borderColor: avatar === x ? accent : 'transparent',
                borderRadius: radius.pill,
              }}
            >
              <Avatar index={x} size={48} />
            </Tap>
          ))}
          <View style={{ flex: 1 }}>
            <Title>{a.name}</Title>
          </View>
        </View>
        <Note>
          Class, position, score and consistency appear after assessment.
          {share ? ' Also shares your pathway, game attributes and medals.' : ''}
        </Note>
      </Card>
      <Card>
        <View style={between}>
          <T>Join public rankings</T>
          <Switch
            trackColor={{ true: accent }}
            accessibilityLabel="Join public rankings"
            value={pub}
            onValueChange={P}
          />
        </View>
        <Note>Opting out removes past listings. Rejoining takes effect at the next assessment.</Note>
        <View style={between}>
          <T>Share training summary</T>
          <Switch
            trackColor={{ true: accent }}
            accessibilityLabel="Share training summary"
            value={share}
            onValueChange={S}
          />
        </View>
        <View style={between}>
          <T>Optional research</T>
          <Switch
            trackColor={{ true: accent }}
            accessibilityLabel="Optional research"
            value={research}
            onValueChange={R}
          />
        </View>
        <Note>
          Save a preference for future analysis of training trends. No research pipeline is active.
          Withdraw here at any time.
        </Note>
        <Btn on={() => save('privacy', { public: pub, share, research, avatar }, 'Profile')}>
          Save privacy settings
        </Btn>
      </Card>
    </>
  )
}
const money = (x: number) => '₹' + (x / 100).toLocaleString('en-IN')
export function Rewards({ s, save }: Props) {
  const { accent: cyan } = useTheme()
  const page = usePageHeight(s.demo, 77)
  const w = s.wallet,
    trial = s.p.paid === null,
    cap = trial ? 34200 : 300000
  // A payout can have a reservation, settlement and reversal. Show its latest stage once.
  const seen = new Set<string>()
  const recent = w.entries.filter((e) => {
    if (e.source === 'Budget') return true
    const key =
      e.destination === 'Reserved' ? e.ref : e.ref.replace(/(Paid|Failed|Rejected|Reversed)$/, '')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  const { ink } = useTheme()
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <Card style={{ gap: 0, padding: 0 }}>
        <View style={{ padding: 18, gap: 13, minHeight: page * 0.284, justifyContent: 'space-between' }}>
          <Label size={12}>{trial ? 'Trial credits' : 'Total recovered'}</Label>
          <Head size={39}>{money(w.earned)}</Head>
          <Note>
            of {money(cap)} recovered ({Math.floor((w.earned * 100) / cap)}%)
          </Note>
          <View style={{ marginVertical: 6 }}>
            <Bar large value={(100 * w.earned) / cap} />
          </View>
        </View>
        <View style={line}>
          <Metrics
            items={[
              ['Available', money(w.available)],
              ['Pending', money(w.reserved)],
              ['Withdrawn', money(w.paid)],
            ]}
          />
        </View>
      </Card>
      <Note>Expired potential {money(s.expiredPotential)} · no deduction from your balance</Note>
      {confirm && (
        <Note>
          Fee {money(s.fees)} · Net {money(w.available - s.fees)}
        </Note>
      )}
      {confirm && <Note>Reserve {money(w.available)} for review in the simulation?</Note>}
      <Tap
        style={{ ...center, backgroundColor: cyan, borderRadius: 30, minHeight: 47 }}
        disabled={trial || !w.available || w.available < 50000}
        on={async () => {
          if (!confirm) setConfirm(true)
          else if (await save('withdraw')) setConfirm(false)
        }}
      >
        <T bold size={16} color={black}>
          {confirm ? 'Confirm simulation' : 'Withdraw ' + money(w.available)}
        </T>
      </Tap>
      {confirm && (
        <Btn ghost on={() => setConfirm(false)}>
          Cancel
        </Btn>
      )}
      <T color={gray} size={12} style={{ textAlign: 'center', marginTop: -9 }}>
        {trial ? 'Trial credits cannot be withdrawn.' : 'Simulated withdrawal • ₹500 minimum'}
      </T>
      <Label style={{ marginTop: 10 }} size={12}>
        Recent activity
      </Label>
      <View>
        {!w.entries.length && <Note>No entries yet.</Note>}
        {recent.slice(0, 3).map((e, i) => {
          const boss = e.ref.startsWith('Week '),
            credit = e.source === 'Budget',
            returned = e.destination === 'Available',
            paid = e.destination === 'Paid'
          return (
            <View
              key={e.id}
              style={{ ...between, ...(i ? line : {}), paddingVertical: 15, minHeight: page * 0.114 }}
            >
              <View style={{ flex: 1, gap: 5 }}>
                <T bold>
                  {boss
                    ? 'Boss Victory'
                    : credit
                      ? e.ref === 'Campaign'
                        ? 'Campaign'
                        : 'Daily Quest'
                      : returned
                        ? 'Returned'
                        : 'Withdrawal'}
                </T>
                <Note>
                  {boss
                    ? 'Weekly encounter'
                    : credit
                      ? new Date(e.at).toLocaleDateString()
                      : paid
                        ? 'Simulation completed'
                        : returned
                          ? e.source === 'Paid'
                            ? 'Reversed'
                            : 'Released from review'
                          : 'Pending review'}
                </Note>
              </View>
              <T bold size={16} color={boss ? ink : credit ? white : gray}>
                {returned ? '+' : '−'}
                {money(e.amount)}
              </T>
            </View>
          )
        })}
      </View>
      <Note>XP {s.stats.xp} is non-cash. Rewards vary by verified activity. No real money moves.</Note>
      {w.payouts.map((p) => (
        <Card key={p.id}>
          <Title>
            {p.status} · {money(p.amount)}
          </Title>
          <Note>
            Fee {money(p.fee)} · Net {money(p.amount - p.fee)}
          </Note>
          <Note>{p.reason || 'Awaiting founder review'}</Note>
        </Card>
      ))}
      <Label>Audit ledger</Label>
      {!w.entries.length && <Note>No entries yet.</Note>}
      {!!w.entries.length && (
        <Card style={{ gap: 0, paddingVertical: 4 }}>
          {w.entries.map((e) => (
            <View
              key={e.id}
              style={{ ...between, paddingVertical: 10, borderBottomWidth: 1, borderColor: border }}
            >
              <View style={{ flex: 1 }}>
                <T bold size={14}>
                  {e.ref.length > 32 ? 'Withdrawal' : e.ref}
                </T>
                <Note>
                  {new Date(e.at).toLocaleDateString()} · {e.source} → {e.destination}
                </Note>
              </View>
              <T>{money(e.amount)}</T>
            </View>
          ))}
        </Card>
      )}
    </>
  )
}
export function Reminders(props: Props) {
  const { s, run, go } = props
  const [tab, setTab] = useState('Inbox')
  const { ink } = useTheme()
  const [message, M] = useState('')
  const a = s.p.profile
  return (
    <>
      <Sections items={['Inbox', 'Schedule']} value={tab} set={setTab} />
      {tab === 'Inbox' ? (
        <>
          <MessageBox s={s} />
          <Inbox {...props} />
          <Item name="System coaching" right={s.companion.frequency} on={() => go('Coaching')} />
        </>
      ) : (
        <Card>
          <Title>Quest reminders</Title>
          <T>{a.mode} · local time</T>
          <Note>
            {hours(a)
              .map((h) => h + ':00')
              .join('  ·  ') || 'No available slots'}
          </Note>
          {Platform.OS === 'web' ? (
            <Note>Scheduling is available on iOS and Android.</Note>
          ) : (
            <>
              <Btn
                on={() =>
                  run(async () => {
                    await reminders(s)
                    M('Enabled. Today’s schedule refreshes when your plan syncs.')
                  })
                }
              >
                Enable reminders
              </Btn>
              <Btn
                ghost
                on={() =>
                  run(async () => {
                    await reminders(s, true)
                    M('Scheduled in 15 minutes.')
                  })
                }
              >
                Remind me in 15 minutes
              </Btn>
              <Btn
                ghost
                on={() =>
                  run(async () => {
                    await clearReminders()
                    M('Reminders cleared.')
                  })
                }
              >
                Turn off
              </Btn>
            </>
          )}
          {!!message && <T color={ink}>{message}</T>}
        </Card>
      )}
    </>
  )
}
export function Delete({ save }: Pick<Props, 'save'>) {
  const [text, S] = useState('')
  return (
    <Card>
      <Title>Delete your account?</Title>
      <T>
        Removes your sign-in, logs and rankings. Unlinked simulated ledger and audit records remain. This
        cannot be undone.
      </T>
      <Field title="Type DELETE" value={text} set={S} />
      <Btn disabled={text !== 'DELETE'} on={() => save('delete', { confirm: text })}>
        Permanently delete
      </Btn>
    </Card>
  )
}
