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
  border,
  between,
  center,
  row,
} from './ui'
import { api } from './client'
import type { Props } from './client'
import { share, reminders, clearReminders, hours, vault } from './device'
export function Profile({ s, go, run, save }: Props) {
  const a = s.p.profile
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
        {[
          'Character Path',
          'Progress',
          'Records',
          'Rank',
          'Meals',
          'Coach',
          'Rewards',
          'Assessment',
          'Reminders',
          'Privacy',
        ].map((x) => (
          <Item
            name={
              (
                {
                  Rank: 'Global Rankings',
                  Progress: 'Progression',
                  Records: 'Training history',
                  Meals: 'Nutrition',
                } as Record<string, string>
              )[x] ?? x
            }
            key={x}
            on={() => go(x)}
          />
        ))}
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
                borderRadius: 30,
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
const money = (x: number) => '₹' + (x / 100).toFixed(2)
export function Rewards({ s, save }: Props) {
  const w = s.wallet
  return (
    <>
      <Card>
        <Note>SIMULATED · {s.p.paid ? '180-DAY PLAN' : 'TRIAL ONLY'}</Note>
        <Note>Available balance</Note>
        <T size={30} bold>
          {money(w.available)}
        </T>
        <T>
          Earned {money(w.earned)} · Reserved {money(w.reserved)}
        </T>
        <Note>Paid {money(w.paid)} · Zero fees</Note>
        <Note>
          ₹3 each for movement or adapted rest, meal participation, recovery and review. ₹30 per weekly
          win and ₹60 for 26 wins. Up to ₹3,000 over 180 days. Trial credits stay separate and cannot be
          withdrawn.
        </Note>
        {s.p.paid !== null && (
          <Btn disabled={!w.available || (w.available < 50000 && s.active)} on={() => save('withdraw')}>
            Request simulated withdrawal
          </Btn>
        )}
        <Note>
          ₹500 minimum except after the programme ends. Founder approval required. No money moves.
        </Note>
      </Card>
      {w.payouts.map((p) => (
        <Card key={p.id}>
          <Title>
            {p.status} · {money(p.amount)}
          </Title>
          <Note>{p.reason || 'Awaiting founder review'}</Note>
        </Card>
      ))}
      <Title>Ledger</Title>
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
export function Reminders({ s, run }: Props) {
  const { ink } = useTheme()
  const [message, M] = useState('')
  const a = s.p.profile
  return (
    <>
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
      <Card>
        <Title>Inbox</Title>
        <MessageBox s={s} />
        <T>
          Week {s.week + 1} · {s.battles[s.week].name}
        </T>
        <Note>
          {s.history.length
            ? 'Assessment published · ' + s.history[0].rank
            : 'Your first assessment is pending.'}
        </Note>
      </Card>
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
