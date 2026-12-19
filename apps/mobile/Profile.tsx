import { radius } from './theme'
import { Inbox } from './System'
import { MessageBox } from './Character'
import React, { useState } from 'react'
import { View, Switch, Platform } from 'react-native'
import {
  T,
  Title,
  Note,
  Btn,
  Field,
  Card,
  Tap,
  Avatar,
  Item,
  useTheme,
  Label,
  Sections,
  Bar,
  Window,
  border,
  between,
  center,
  row,
} from './ui'
import { api } from './client'
import type { Props } from './client'
import { checkDeviceCache, share, reminders, clearReminders, hours, vault } from './device'
export function Profile({ s, go }: Props) {
  const a = s.p.profile
  return (
    <>
      <View style={{ gap: 4, paddingVertical: 9 }}>
        <Label>
          {a.path} · Level {s.stats.level} · Day {s.n}
        </Label>
        <Title>{a.name}</Title>
        <Note>{a.goal}</Note>
      </View>
      <Label>Training</Label>
      <Card style={{ gap: 0, paddingVertical: 1 }}>
        <Item name="Rivals" sub="Personal benchmarks and inspiration" on={() => go('Rivals')} />
        <Item name="Progression" on={() => go('Progress')} />
        <Item name="Training history" on={() => go('Records')} />
        <Item name="Nutrition" on={() => go('Meals')} />
        <Item name="Coach" on={() => go('Coach')} />
      </Card>
      <Label>Preferences</Label>
      <Card style={{ gap: 0, paddingVertical: 1 }}>
        <Item name="Notifications" on={() => go('Reminders')} />
        <Item name="Rewards" on={() => go('Rewards')} />
        <Item name="Privacy" on={() => go('Privacy')} />
        <Item name="Account" sub="Plan, sync and data" on={() => go('Account')} />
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
  const w = s.wallet,
    trial = s.p.paid === null,
    cap = trial ? 34200 : 300000
  const { ink } = useTheme()
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <Window title={trial ? 'Trial credits' : 'Cashback recovery'} aside={<Label>Simulated</Label>}>
        <View style={{ gap: 6 }}>
          <Label color="#f2fbff" size={13}>
            {money(w.earned)} / {money(cap)}
          </Label>
          <Bar large value={(100 * w.earned) / cap} />
        </View>
        <View style={{ ...row, gap: 6 }}>
          {['Available', 'Pending', 'Withdrawn'].map((name, i) => (
            <View
              key={name}
              style={{
                ...center,
                flex: 1,
                borderWidth: 1,
                borderColor: i ? border : ink,
                borderRadius: 6,
                backgroundColor: '#142b3b',
                gap: 5,
                paddingVertical: 9,
              }}
            >
              <Label color={i === 1 ? undefined : '#effaff'} size={11}>
                {name}
              </Label>
              <Label strong color={i === 0 ? ink : i === 2 ? '#f6fcff' : undefined} size={16}>
                {money([w.available, w.reserved, w.paid][i])}
              </Label>
            </View>
          ))}
        </View>
        {confirm && <Note>Reserve {money(w.available)} for review in the simulation?</Note>}
        <Btn
          disabled={trial || !w.available || (w.available < 50000 && s.active)}
          on={async () => {
            if (!confirm) setConfirm(true)
            else if (await save('withdraw')) setConfirm(false)
          }}
        >
          {confirm ? '[ CONFIRM SIMULATION ]' : '[ WITHDRAW ' + money(w.available) + ' ]'}
        </Btn>
        {confirm && (
          <Btn ghost on={() => setConfirm(false)}>
            Cancel
          </Btn>
        )}
        <Label>
          {Math.floor((w.earned * 100) / cap)}% recovered • Non-cash XP {s.stats.xp}
        </Label>
        <Note>
          {trial
            ? 'Trial credits cannot be withdrawn. The simulation has a separate ₹3,000 cap.'
            : '₹500 minimum during the programme. No real money moves.'}
        </Note>
      </Window>
      <Note>
        ₹3 per qualifying daily commitment · ₹30 per weekly win · ₹60 for clearing all 26 weeks.
      </Note>
      {w.payouts.map((p) => (
        <Card key={p.id}>
          <Title>
            {p.status} · {money(p.amount)}
          </Title>
          <Note>{p.reason || 'Awaiting founder review'}</Note>
        </Card>
      ))}
      <Label>[ Audit ledger ]</Label>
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
                    await reminders(a)
                    M('Scheduled on this device.')
                  })
                }
              >
                Enable reminders
              </Btn>
              <Btn
                ghost
                on={() =>
                  run(async () => {
                    await reminders(a, true)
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
