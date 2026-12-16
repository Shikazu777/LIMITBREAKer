import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  AppState,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import {
  House,
  Dumbbell,
  Swords,
  ChartNoAxesColumn,
  UserRound,
  ChevronLeft,
  X,
} from 'lucide-react-native'
import {
  T,
  Title,
  Note,
  Btn,
  Card,
  Tap,
  green,
  white,
  gray,
  black,
  border,
  between,
  row,
  center,
} from './ui'
import { api, sync, update, Offline, type State, type Props } from './client'
import { token, vault } from './device'
import { Onboard, Welcome } from './Auth'
import { Home, Story } from './Dashboard'
import { Rankings, Assessment } from './Rankings'
import { Training } from './Training'
import { Meals, Progress, Quest, Coach } from './Activities'
import { Profile, Rewards, Privacy, Reminders, Delete } from './Profile'
import { tasks } from '../../packages/rules'
const tabs = ['Home', 'Train', 'Story', 'Rank', 'Profile']
const screens: Record<string, React.ComponentType<Props>> = {
  Home,
  Story,
  Rank: Rankings,
  Assessment,
  Train: Training,
  Meals,
  Progress,
  Profile,
  Rewards,
  Privacy,
  Reminders,
  Coach,
  'Delete account': Delete,
}
function Screen(props: Props & { route: string }) {
  const { s, route, go, save } = props
  if (
    !s.active &&
    ![
      'Rewards',
      'Privacy',
      'Profile',
      'Delete account',
      'Story',
      'Progress',
      'Assessment',
      'Reminders',
    ].includes(route)
  )
    return (
      <>
        <Card>
          <Title>{s.p.paid ? 'Programme complete' : 'Your trial has ended'}</Title>
          <T>
            Level {s.stats.level} · {s.stats.xp} XP · {s.p.profile.path}
          </T>
          {!s.p.paid && (
            <>
              <Note>
                {29 - s.n} days remain including today. Your trial profile will be deleted on day 29.
                Export from Profile before then.
              </Note>
              <T>
                Simulated plan · ₹3,000 for 180 days. Earn up to ₹3,000 in simulated credits for
                consistent participation. No payment is collected.
              </T>
              <Btn on={() => save('subscribe', {}, 'Home')}>Activate simulation</Btn>
            </>
          )}
          <Btn ghost on={() => go('Profile')}>
            Account settings
          </Btn>
        </Card>
      </>
    )
  if (route === 'Session summary') {
    const r = s.day.sessions.at(-1)!
    return (
      <Card>
        <Title>
          {r.exercise} · {r.count} / {r.target}
        </Title>
        <T>
          {r.verified ? 'Verified' : 'Unverified'} · {r.invalid} partial · {r.quality}% usable frames
        </T>
        <Note>
          {r.verified ? 'All valid movement counts are recorded.' : 'Saved to personal history only.'}
        </Note>
        <Btn on={() => go('Progress')}>View progress</Btn>
      </Card>
    )
  }
  const Component = screens[route]
  return Component ? <Component {...props} /> : <Quest {...props} />
}
function Shell() {
  const [accountTools, showTools] = useState(false)
  const [s, S] = useState<State>(),
    [route, R] = useState('Home'),
    [onboard, O] = useState(false),
    [expired, H] = useState(false),
    [loading, L] = useState(true),
    [busy, B] = useState(false),
    [error, E] = useState(''),
    [offline, F] = useState(false)
  const lock = useRef(false),
    scroll = useRef<ScrollView>(null)
  function go(x: string) {
    R(x)
    E('')
    scroll.current?.scrollTo({ y: 0, animated: false })
  }
  function back() {
    go(
      ['Privacy', 'Rewards', 'Delete account', 'Progress', 'Coach'].includes(route)
        ? 'Profile'
        : route === 'Assessment'
          ? 'Rank'
          : 'Home',
    )
  }
  async function run(task: () => Promise<void>) {
    if (lock.current) return
    lock.current = true
    B(true)
    E('')
    try {
      await task()
    } catch (e: any) {
      E(e.message)
      if (e.message === 'Sign in again.') {
        S(undefined)
        O(false)
      }
      if (e instanceof Offline || e.message?.startsWith('Saved on device')) F(true)
    } finally {
      lock.current = false
      B(false)
      L(false)
    }
  }
  function accept(result: any) {
    F(false)
    O(!!result.onboard)
    H(!!result.expired)
    S(result.p ? result : undefined)
  }
  async function refresh() {
    try {
      if (!(await token())) {
        const r = await api('demo')
        if (!r.token) {
          S(undefined)
          return
        }
        await token(r.token)
      }
      accept(await update('state', {}))
    } catch (e) {
      if (e instanceof Offline) {
        const cache = await vault('state')
        if (cache) {
          accept(cache)
          F(true)
          return
        }
      }
      throw e
    }
  }
  useEffect(() => {
    run(refresh)
  }, [])
  useEffect(() => {
    const sub =
      Platform.OS === 'web'
        ? null
        : BackHandler.addEventListener('hardwareBackPress', () => {
            if (route === 'Home') return false
            back()
            return true
          })
    const active = AppState.addEventListener('change', (v) => {
      if (v === 'active' && s && route !== 'Train') run(refresh)
    })
    return () => {
      sub?.remove()
      active.remove()
    }
  }, [route, s])
  async function save(action: string, data = {}, next?: string) {
    let success = false
    await run(async () => {
      if (action === 'state') await sync()
      const result = await update(action, data, s?.n)
      if (['logout', 'delete'].includes(action)) {
        await token('')
        go('Home')
      }
      accept(result)
      if (next) go(next)
      success = true
    })
    return success
  }
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: black, width: '100%', maxWidth: 510, alignSelf: 'center' }}
    >
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {s && route !== 'Home' && (
          <View style={{ ...between, paddingHorizontal: 13, minHeight: 62 }}>
            <Tap label="Back" on={back} style={{ padding: 6 }}>
              <ChevronLeft size={29} color={white} />
            </Tap>
            <T size={21} bold>
              {route === 'Rank' ? 'Global Rankings' : route}
            </T>
            <View style={{ width: 41 }} />
          </View>
        )}
        {offline && (
          <Tap on={() => run(refresh)}>
            <T style={{ textAlign: 'center' }} color="#ffd590" size={14}>
              Offline · tap to reconnect
            </T>
          </Tap>
        )}
        {!!error && (
          <Tap style={{ ...between, padding: 14, backgroundColor: '#382228' }} on={() => E('')}>
            <T style={{ flex: 1 }} size={14}>
              {error}
            </T>
            <X color={white} size={18} />
          </Tap>
        )}
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 34, paddingTop: 10, gap: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          {loading ? (
            <ActivityIndicator color={green} />
          ) : onboard ? (
            <>
              <Onboard save={save} expired={expired} />
              <Btn ghost on={() => save('logout')}>
                Sign out
              </Btn>
              <Btn ghost on={() => showTools(!accountTools)}>
                Account options
              </Btn>
              {accountTools && (
                <>
                  <Btn ghost on={() => run(async () => shareExport())}>
                    Export account
                  </Btn>
                  <Delete save={save} />
                </>
              )}
            </>
          ) : s ? (
            <Screen key={route} route={route} s={s} go={go} save={save} run={run} />
          ) : (
            <Welcome run={run} refresh={refresh} />
          )}
        </ScrollView>
        {busy && <ActivityIndicator color={green} style={{ position: 'absolute', top: 5, right: 5 }} />}
        {s && tabs.includes(route) && (
          <View
            style={{
              borderTopWidth: 1,
              borderColor: border,
              paddingTop: 8,
              paddingBottom: 9,
              backgroundColor: '#0c0c0f',
            }}
          >
            <View style={row}>
              {[House, Dumbbell, Swords, ChartNoAxesColumn, UserRound].map((Icon, i) => {
                const x = tabs[i],
                  color = x === route ? green : gray
                return (
                  <Tap
                    key={x}
                    label={x}
                    style={{ flex: 1, ...center, gap: 4, minHeight: 51 }}
                    on={() => go(x)}
                  >
                    <Icon color={color} size={24} strokeWidth={1.8} />
                    <T color={color} size={12}>
                      {x}
                    </T>
                  </Tap>
                )
              })}
            </View>
            {s.demo && (
              <T color={gray} size={11} style={{ textAlign: 'center' }}>
                Sample players · simulated rewards
              </T>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
async function shareExport() {
  const { share } = await import('./device')
  await share(await api('export'))
}
export default function App() {
  return (
    <SafeAreaProvider style={{ backgroundColor: '#050506' }}>
      <Shell />
    </SafeAreaProvider>
  )
}
