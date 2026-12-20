import { checkCamera } from './Camera'
import { Custom } from './Custom'
import { Walk } from './Walk'
import { Capture } from './Plate'
import { Library } from './Library'
import { Header, Navigation, Transmissions } from './Hud'

import { useFonts } from 'expo-font'
import { X } from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  View,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import type { Signal } from '../../packages/rules'
import { calendar } from '../../packages/rules'
import { Coach, Meals, Progress, Quest } from './Activities'
import { Photos } from './Photos'
import { Onboard, Welcome, Edit } from './Auth'
import { Coaching, MessageBox, Reference, Rivals } from './Character'
import { api, Offline, sync, update, type Props, type State } from './client'
import { Home, Quests, Story } from './Dashboard'
import { token, vault, refreshReminders } from './device'
import { Account, Delete, Privacy, Profile, Reminders, Rewards } from './Profile'
import { Progression, StatsOverview } from './Progression'
import { Assessment, Rankings } from './Rankings'
import { Pulse } from './System'
import { body, display, hud, mono, monoBold, radius, themeFor, Theme, useTheme } from './theme'
import { Training } from './Training'
import {
  between,
  black,
  Btn,
  Card,
  center,
  Head,
  Label,
  Note,
  Reveal,
  Sections,
  T,
  Tap,
  Title,
  white,
} from './ui'
const labels: Record<string, string> = {
  Train: 'Training',
  Rank: 'Rankings',
  Progress: 'Progression',
  Records: 'Personal records',
  Rewards: 'Rewards & withdrawals',
  Meals: 'Nutrition',
  Reminders: 'Notifications',
  Assessment: 'Rank assessment',
  Quests: 'Quest log',
  Coaching: 'System coaching',
}
const tabs = ['Home', 'Train', 'Progress', 'Rivals', 'Rewards']

function currentTab(route: string) {
  if (route.startsWith('Train/')) return 'Train'
  if (route.startsWith('Guide/')) return 'Rivals'
  return ({ Rank: 'Progress' } as Record<string, string>)[route] ?? route
}
const screens: Record<string, React.ComponentType<Props>> = {
  Home,
  Photos,
  Edit,
  Library,
  Walk,
  Capture,
  Story,
  Rank: Rankings,
  Assessment,
  Train: Training,
  Meals,
  Records: Progress,
  Progress: Progression,
  Rivals,
  Quests,
  Coaching,
  Profile,
  Account,
  Rewards,
  Privacy,
  Reminders,
  Coach,
  'Delete account': Delete,
}
function Screen(props: Props & { route: string }) {
  const { s, route, go, save } = props
  const { ink } = useTheme()
  if (
    !s.active &&
    !route.startsWith('Guide/') &&
    ![
      'Rewards',
      'Privacy',
      'Profile',
      'Delete account',
      'Story',
      'Progress',
      'Rank',
      'Records',
      'Rivals',
      'Coaching',
      'Quests',
      'Account',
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
    const result = r?.receipt
    if (!r) return <Btn on={() => go('Records')}>View training history</Btn>
    return (
      <>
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
        </Card>
        {result && (
          <Card>
            <Label>Session impact</Label>
            <Head size={25}>
              +{result.xp} XP {result.record ? ' · PR achieved' : ''}
            </Head>
            <T>
              {result.verifiedQuest
                ? 'Training quest verified'
                : s.day.done.includes(0)
                  ? 'Quest already completed'
                  : 'Movement goal pending'}
            </T>
            {result.gains.map((g) => (
              <View key={g.name} style={{ ...between, paddingVertical: 3 }}>
                <View style={{ flex: 1 }}>
                  <T bold>{g.name} XP</T>
                  {g.parts.map((part, i) => (
                    <Note key={i}>
                      {typeof part === 'string' ? part : part.name + ' XP +' + part.amount}
                    </Note>
                  ))}
                </View>
                <Label color={ink} size={15}>
                  +{g.amount}
                </Label>
              </View>
            ))}
            {!!result.gains.length && (
              <Note>Attribute XP tracks practice separately from player XP.</Note>
            )}
            <T>
              Weekly preparation · {result.before}% → {result.after}%
            </T>
            <T>
              Provisional score · {result.scoreBefore} → {result.scoreAfter}
            </T>
            <Note>Next class assessment · {new Date(s.next).toLocaleDateString()}</Note>
          </Card>
        )}
        {s.companion.recent[0]?.at === r.at && <MessageBox s={s} />}
        <Btn on={() => go('Progress')}>View progress</Btn>
        <Btn ghost on={() => go('Records')}>
          Training history
        </Btn>
        <Btn ghost on={() => go('Home')}>
          Home
        </Btn>
      </>
    )
  }
  if (route === 'Custom' || route.startsWith('Custom/'))
    return <Custom {...props} id={route.split('/')[1]} />
  if (route.startsWith('Guide/')) return <Reference {...props} />
  if (route.startsWith('Train/'))
    return (
      <Training
        {...props}
        scope={route.split('/')[2]}
        initial={route.split('/')[1] as import('../../packages/pose').Exercise}
      />
    )
  if (route === 'Progress' || route === 'Rank')
    return (
      <>
        <StatsOverview s={s} go={go} />
        <Sections
          items={['Attributes', 'Leaderboard']}
          value={route === 'Rank' ? 'Leaderboard' : 'Attributes'}
          set={(x) => go(x === 'Leaderboard' ? 'Rank' : 'Progress')}
        />
        {route === 'Rank' ? <Rankings {...props} /> : <Progression {...props} />}
      </>
    )
  const Component = screens[route]
  return Component ? <Component {...props} /> : <Quest {...props} />
}
function Shell() {
  const [capturing, setCapturing] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [pulse, setPulse] = useState<Signal>()
  const responseId = useRef<string>('')
  const [accountTools, showTools] = useState(false)
  const [s, S] = useState<State>(),
    [route, R] = useState('Home'),
    [onboard, O] = useState(false),
    [expired, H] = useState(false),
    [loading, L] = useState(true),
    [busy, B] = useState(false),
    [error, E] = useState(''),
    [offline, F] = useState(false)
  const tab = currentTab(route)
  const theme = s?.history[0]?.rank ? themeFor(s.history[0].rank) : hud
  const { accent } = theme
  const stack = useRef<string[]>([])
  const lock = useRef(false),
    scroll = useRef<ScrollView>(null)
  function go(x: string) {
    setPulse(undefined)
    if (x === 'Reminders') {
      setDrawer(true)
      if (s?.p.signals?.some((m) => !m.read) && !offline) void save('read')
      return
    }
    setDrawer(false)
    if (tabs.includes(x) || x === 'Rank' || x.startsWith('Train/') || x === 'Profile') stack.current = []
    else if (stack.current.includes(x))
      stack.current = stack.current.slice(0, stack.current.lastIndexOf(x))
    else if (route !== x) stack.current.push(route)
    R(x)
    E('')
    scroll.current?.scrollTo({ y: 0, animated: false })
  }
  function back() {
    setPulse(undefined)
    R(stack.current.pop() ?? 'Home')
    E('')
    scroll.current?.scrollTo({ y: 0, animated: false })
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
        setCapturing(false)
        setDrawer(false)
        R('Home')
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
    if (!result.p) {
      setPulse(undefined)
      setDrawer(false)
    }
    const latest = result.p?.signals?.[0]
    if (latest && s && latest.key !== s.p.signals?.[0]?.key && !latest.read && tab !== 'Train')
      setPulse(latest)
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
        if (
          cache?.challenge &&
          cache?.estimate?.breakdown &&
          cache.companion &&
          'rival' in cache.companion &&
          Number.isFinite(cache.stats?.combatPower) &&
          Date.now() >= cache.now - 300000 &&
          Date.now() - cache.now < 86400000
        ) {
          accept(cache)
          F(true)
          return
        }
      }
      throw e
    }
  }
  useEffect(() => {
    if (Platform.OS === 'web' || !s?.active) return
    let alive = true
    let sub: { remove: () => void } | undefined
    import('expo-notifications')
      .then((N) => {
        if (!alive) return
        const receive = (r: import('expo-notifications').NotificationResponse | null) => {
          if (!r || r.notification.request.content.data?.route !== 'Quests') return
          const id = r.notification.request.identifier + '-' + r.notification.date
          if (responseId.current === id) return
          responseId.current = id
          if (tab !== 'Train') go('Quests')
          N.clearLastNotificationResponseAsync().catch(() => {})
        }
        sub = N.addNotificationResponseReceivedListener(receive)
        receive(N.getLastNotificationResponse())
      })
      .catch(() => {})
    return () => {
      alive = false
      sub?.remove()
    }
  }, [s?.active, route])
  useEffect(() => {
    if (s && !offline) refreshReminders(s).catch(() => {})
  }, [s, offline])
  useEffect(() => {
    run(refresh)
  }, [])
  useEffect(() => {
    const sub =
      Platform.OS === 'web'
        ? null
        : BackHandler.addEventListener('hardwareBackPress', () => {
            if (capturing) return true
            if (route === 'Home') return false
            back()
            return true
          })
    const active = AppState.addEventListener('change', (v) => {
      if (v === 'active' && s && tab !== 'Train') run(refresh)
    })
    return () => {
      sub?.remove()
      active.remove()
    }
  }, [route, s, capturing])
  useEffect(() => {
    if (!s || offline) return
    const start = Date.now(),
      zone = s.p.profile.zone
    const timer = setInterval(() => {
      const now = s.now + Date.now() - start
      if (
        !capturing &&
        (s.day.opportunities?.some((q) => q.end > s.now && now >= q.end) ||
          now >= s.next + 60000 ||
          calendar(now, zone) !== calendar(s.now, zone))
      )
        run(refresh)
    }, 30000)
    return () => clearInterval(timer)
  }, [s, offline, capturing])
  async function save(action: string, data = {}, next?: string) {
    let success = false
    await run(async () => {
      if (action === 'state') await sync()
      if (action === 'beginRaid') await checkCamera()
      const result = await update(action, data, s?.n)
      if (['logout', 'delete'].includes(action)) {
        await token('')
        go('Home')
      }
      accept(result)
      if (next) go(next)
      const latest = result.p?.signals?.[0]
      if (s && latest && !latest.read && latest.key !== s.p.signals?.[0]?.key) setPulse(latest)
      success = true
    })
    return success
  }
  return (
    <Theme.Provider value={theme}>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: black, width: '100%', maxWidth: 510, alignSelf: 'center' }}
      >
        <StatusBar barStyle="light-content" />

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {s && !capturing && (route !== 'Meals' || !s.active) && (
            <Header route={route} title={labels[route] ?? route} back={back} s={s} go={go} />
          )}
          {offline && (
            <Tap on={() => run(refresh)}>
              <T style={{ textAlign: 'center' }} color="#ffd590" size={14}>
                Offline · tap to reconnect
              </T>
            </Tap>
          )}
          {!!error && (
            <Tap
              style={{
                ...between,
                padding: 14,
                marginHorizontal: 14,
                borderRadius: radius.card,
                backgroundColor: '#382228',
              }}
              on={() => E('')}
            >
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
            contentContainerStyle={{ paddingHorizontal: 17, paddingBottom: 20, paddingTop: 19, gap: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            {loading ? (
              <ActivityIndicator color={accent} />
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
              <Reveal key={route}>
                <Screen
                  onCapture={(live) => {
                    setCapturing(live)
                    if (live) scroll.current?.scrollTo({ y: 0, animated: false })
                  }}
                  route={route}
                  s={s}
                  go={go}
                  save={save}
                  run={run}
                />
              </Reveal>
            ) : (
              <Welcome run={run} refresh={refresh} />
            )}
          </ScrollView>
          {pulse && s && tab !== 'Train' && (
            <Pulse key={pulse.key} notice={pulse} close={() => setPulse(undefined)} go={go} />
          )}
          {busy && (
            <ActivityIndicator color={accent} style={{ position: 'absolute', top: 5, right: 5 }} />
          )}
          {s && <Navigation s={s} tab={tab} go={go} capturing={capturing} />}
          {s && drawer && (
            <Transmissions
              s={s}
              go={go}
              run={run}
              save={save}
              error={error}
              close={() => setDrawer(false)}
            />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Theme.Provider>
  )
}
async function shareExport() {
  const { share } = await import('./device')
  await share(await api('export'))
}
export default function App() {
  const [loaded, error] = useFonts({
    [display]: require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'),
    [body]: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
    [mono]: require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
    [monoBold]: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
    InterItalic: require('@expo-google-fonts/inter/400Regular_Italic/Inter_400Regular_Italic.ttf'),
  })
  if (!loaded && !error)
    return (
      <View style={{ flex: 1, ...center, backgroundColor: black }}>
        <ActivityIndicator color={white} />
      </View>
    )
  return (
    <SafeAreaProvider style={{ backgroundColor: '#0B0B0E' }}>
      <Shell />
    </SafeAreaProvider>
  )
}
