import { useFonts } from 'expo-font'
import { Theme, themeFor, useTheme, radius, surface, body, display, mono, monoBold } from './theme'
import { Brand, Head, Label, Reveal, Sections } from './ui'
import { Progression } from './Progression'
import { Pulse } from './System'
import type { Signal } from '../../packages/rules'
import { Rivals, Reference, Coaching, MessageBox } from './Character'
import { ChartNoAxesCombined, Crosshair, Wallet } from 'lucide-react-native'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  AppState,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { House, Dumbbell, UserRound, ChevronLeft, X } from 'lucide-react-native'
import { T, Title, Note, Btn, Card, Tap, white, gray, black, border, between, row, center } from './ui'
import { api, sync, update, Offline, type State, type Props } from './client'
import { token, vault } from './device'
import { Onboard, Welcome } from './Auth'
import { Home, Story, Quests } from './Dashboard'
import { Rankings, Assessment } from './Rankings'
import { Training } from './Training'
import { Meals, Progress, Quest, Coach } from './Activities'
import { Profile, Account, Rewards, Privacy, Reminders, Delete } from './Profile'
import { calendar } from '../../packages/rules'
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
const tabs = ['Home', 'Train', 'Progress', 'Rivals', 'Story']
const names = ['HOME', 'TRAIN', 'STATS', 'RIVALS', 'LEDGER']
function currentTab(route: string) {
  if (route.startsWith('Train/')) return 'Train'
  return ({ Rank: 'Progress', Rewards: 'Story' } as Record<string, string>)[route] ?? route
}
const screens: Record<string, React.ComponentType<Props>> = {
  Home,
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
  if (route.startsWith('Guide/')) return <Reference {...props} />
  if (route.startsWith('Train/'))
    return (
      <Training {...props} initial={route.split('/')[1] as import('../../packages/pose').Exercise} />
    )
  if (route === 'Progress' || route === 'Rank')
    return (
      <>
        <Sections
          items={['ATTRIBUTES', 'GLOBAL RANK']}
          value={route === 'Rank' ? 'GLOBAL RANK' : 'ATTRIBUTES'}
          set={(x) => go(x === 'GLOBAL RANK' ? 'Rank' : 'Progress')}
        />
        {route === 'Rank' ? <Rankings {...props} /> : <Progression {...props} />}
      </>
    )
  if (route === 'Story' || route === 'Rewards')
    return (
      <>
        <Sections
          items={['WEEKLY BOSS', 'CASHBACK']}
          value={route === 'Story' ? 'WEEKLY BOSS' : 'CASHBACK'}
          set={(x) => go(x === 'WEEKLY BOSS' ? 'Story' : 'Rewards')}
        />
        {route === 'Story' ? <Story {...props} /> : <Rewards {...props} />}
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
  const theme = themeFor(s?.history[0]?.rank)
  const { accent, ink } = theme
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
    if (tabs.includes(currentTab(x))) stack.current = []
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
        if (cache?.estimate?.breakdown && cache.companion && 'rival' in cache.companion) {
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
      if (v === 'active' && s && tab !== 'Train') run(refresh)
    })
    return () => {
      sub?.remove()
      active.remove()
    }
  }, [route, s])
  useEffect(() => {
    if (!s || offline) return
    const start = Date.now(),
      zone = s.p.profile.zone
    const timer = setInterval(() => {
      const now = s.now + Date.now() - start
      if (now >= s.next + 60000 || calendar(now, zone) !== calendar(s.now, zone)) run(refresh)
    }, 30000)
    return () => clearInterval(timer)
  }, [s, offline])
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
          {s &&
            !capturing &&
            (tabs.includes(tab) ? (
              <View
                style={{
                  ...between,
                  borderBottomWidth: 1,
                  borderColor: border,
                  paddingLeft: 15,
                  paddingRight: 8,
                  minHeight: 54,
                }}
              >
                <Tap label="Dashboard" on={() => go('Home')}>
                  <Brand />
                </Tap>
                <View style={{ ...row, gap: 4 }}>
                  <Tap
                    label="Notifications"
                    style={{ ...center, minWidth: 52 }}
                    on={() => go('Reminders')}
                  >
                    <View
                      style={{
                        ...center,
                        borderColor: border,
                        borderWidth: 1,
                        borderRadius: radius.chip,
                        backgroundColor: surface,
                        width: 48,
                        height: 34,
                      }}
                    >
                      <Label color={ink} size={12} strong>
                        [ ! ]
                      </Label>
                    </View>
                    {s.p.signals?.some((m) => !m.read) && (
                      <View
                        style={{
                          position: 'absolute',
                          width: 9,
                          height: 9,
                          borderRadius: radius.pill,
                          top: 6,
                          right: 1,
                          backgroundColor: ink,
                          borderWidth: 1,
                          borderColor: black,
                        }}
                      />
                    )}
                  </Tap>
                  <Tap label="Player profile" style={{ ...center, width: 44 }} on={() => go('Profile')}>
                    <UserRound color={white} size={21} />
                  </Tap>
                </View>
              </View>
            ) : (
              <View
                style={{
                  ...between,
                  paddingHorizontal: 10,
                  borderBottomWidth: 1,
                  borderColor: border,
                  minHeight: 56,
                }}
              >
                <Tap label="Back" on={back} style={{ ...center, width: 44 }}>
                  <ChevronLeft size={23} color={white} />
                </Tap>
                <Head size={19} style={{ flex: 1, textAlign: 'center', textTransform: 'uppercase' }}>
                  {route.startsWith('Guide/') ? 'Inspiration guide' : (labels[route] ?? route)}
                </Head>
                <View style={{ width: 44 }} />
              </View>
            ))}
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
            contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 30, paddingTop: 13, gap: 12 }}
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
          {s && !capturing && tabs.includes(tab) && (
            <View
              style={{
                borderTopWidth: 1,
                borderColor: border,
                paddingTop: 0,
                paddingBottom: 4,
                backgroundColor: black,
              }}
            >
              <View style={{ ...row, gap: 0 }}>
                {[House, Dumbbell, ChartNoAxesCombined, Crosshair, Wallet].map((Icon, i) => {
                  const x = tabs[i],
                    color = x === tab ? ink : gray
                  return (
                    <Tap
                      key={x}
                      label={names[i]}
                      selected={tab === x}
                      style={{
                        flex: 1,
                        ...center,
                        gap: 4,
                        minHeight: 53,
                        borderRadius: radius.control,
                      }}
                      on={() => go(x)}
                    >
                      <Icon color={x === tab ? accent : gray} size={20} strokeWidth={1.9} />
                      <Label color={color} size={10} strong={tab === x}>
                        {names[i]}
                      </Label>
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
          {s && drawer && (
            <Modal visible transparent animationType="none" onRequestClose={() => setDrawer(false)}>
              <View style={{ flex: 1, backgroundColor: '#000A', alignItems: 'flex-end' }}>
                <Pressable
                  accessibilityLabel="Close alert drawer"
                  style={{ position: 'absolute', inset: 0 }}
                  onPress={() => setDrawer(false)}
                />
                <SafeAreaView
                  style={{
                    backgroundColor: black,
                    width: '92%',
                    maxWidth: 435,
                    height: '100%',
                    borderTopLeftRadius: radius.window,
                    borderBottomLeftRadius: radius.window,
                    borderLeftWidth: 1,
                    borderColor: theme.edge,
                  }}
                >
                  <View style={{ ...between, paddingHorizontal: 16, paddingVertical: 8 }}>
                    <Head color={ink} size={17} style={{ letterSpacing: 1.1 }}>
                      [ ! ] SYSTEM ALERTS
                    </Head>
                    <Tap
                      label="Close alerts"
                      on={() => setDrawer(false)}
                      style={{ width: 44, ...center }}
                    >
                      <X size={20} color={white} />
                    </Tap>
                  </View>
                  <ScrollView contentContainerStyle={{ padding: 16 }}>
                    <Reveal>
                      {!!error && <Note>{error}</Note>}
                      <Reminders s={s} go={go} run={run} save={save} />
                    </Reveal>
                  </ScrollView>
                </SafeAreaView>
              </View>
            </Modal>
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
    [display]: require('@expo-google-fonts/rajdhani/700Bold/Rajdhani_700Bold.ttf'),
    [body]: require('@expo-google-fonts/rajdhani/600SemiBold/Rajdhani_600SemiBold.ttf'),
    [mono]: require('@expo-google-fonts/jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf'),
    [monoBold]: require('@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf'),
  })
  if (!loaded && !error)
    return (
      <View style={{ flex: 1, ...center, backgroundColor: black }}>
        <ActivityIndicator color={white} />
      </View>
    )
  return (
    <SafeAreaProvider style={{ backgroundColor: '#050506' }}>
      <Shell />
    </SafeAreaProvider>
  )
}
