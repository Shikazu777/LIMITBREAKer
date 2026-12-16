import { useFonts } from 'expo-font'
import { Theme, themeFor } from './theme'
import { Brand, Head, Label, Reveal } from './ui'
import { Progression } from './Progression'
import { Character, MessageBox } from './Character'
import { Bell, BookOpen, Trophy, Settings } from 'lucide-react-native'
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
import { House, Dumbbell, UserRound, ChevronLeft, X } from 'lucide-react-native'
import { T, Title, Note, Btn, Card, Tap, white, gray, black, border, between, row, center } from './ui'
import { api, sync, update, Offline, type State, type Props } from './client'
import { token, vault } from './device'
import { Onboard, Welcome } from './Auth'
import { Home, Story } from './Dashboard'
import { Rankings, Assessment } from './Rankings'
import { Training } from './Training'
import { Meals, Progress, Quest, Coach } from './Activities'
import { Profile, Rewards, Privacy, Reminders, Delete } from './Profile'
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
}
const tabs = ['Home', 'Train', 'Story', 'Rank', 'Profile']
const screens: Record<string, React.ComponentType<Props>> = {
  Home,
  Story,
  Rank: Rankings,
  Assessment,
  Train: Training,
  Meals,
  Records: Progress,
  Progress: Progression,
  'Character Path': Character,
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
      'Records',
      'Character Path',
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
              +{result.xp} XP {result.record ? ' · Personal record' : ''}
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
                  <T bold>{g.name}</T>
                  <Note>{g.parts.join(', ')}</Note>
                </View>
                <T>+{g.amount} XP</T>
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
  const theme = themeFor(s?.history[0]?.rank)
  const { accent, ink, tint } = theme
  const stack = useRef<string[]>([])
  const lock = useRef(false),
    scroll = useRef<ScrollView>(null)
  function go(x: string) {
    if (tabs.includes(x)) stack.current = []
    else if (route !== x) stack.current.push(route)
    R(x)
    E('')
    scroll.current?.scrollTo({ y: 0, animated: false })
  }
  function back() {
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
        if (cache?.stats?.skills && cache.companion) {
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
            (tabs.includes(route) ? (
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
                <View style={{ ...row, gap: 1 }}>
                  <Tap label="Notifications" style={{ ...center, width: 44 }} on={() => go('Reminders')}>
                    <Bell color={white} size={21} strokeWidth={1.7} />
                  </Tap>
                  <Tap
                    label={route === 'Home' ? 'Player profile' : 'Settings'}
                    style={{ ...center, width: 44 }}
                    on={() => go(route === 'Home' ? 'Profile' : 'Privacy')}
                  >
                    {route === 'Home' ? (
                      <UserRound color={white} size={21} />
                    ) : (
                      <Settings color={white} size={21} strokeWidth={1.7} />
                    )}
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
                <Head size={19}>{labels[route] ?? route}</Head>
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
                <Screen route={route} s={s} go={go} save={save} run={run} />
              </Reveal>
            ) : (
              <Welcome run={run} refresh={refresh} />
            )}
          </ScrollView>
          {busy && (
            <ActivityIndicator color={accent} style={{ position: 'absolute', top: 5, right: 5 }} />
          )}
          {s && tabs.includes(route) && (
            <View
              style={{
                borderTopWidth: 1,
                borderColor: border,
                paddingTop: 0,
                paddingBottom: 4,
                backgroundColor: '#0c0c0f',
              }}
            >
              <View style={{ ...row, gap: 0 }}>
                {[House, Dumbbell, BookOpen, Trophy, UserRound].map((Icon, i) => {
                  const x = tabs[i],
                    color = x === route ? ink : gray
                  return (
                    <Tap
                      key={x}
                      label={labels[x] ?? x}
                      selected={route === x}
                      style={{
                        flex: 1,
                        ...center,
                        gap: 4,
                        minHeight: 53,
                        backgroundColor: route === x ? tint : 'transparent',
                        borderTopWidth: 2,
                        borderColor: route === x ? accent : 'transparent',
                      }}
                      on={() => go(x)}
                    >
                      <Icon color={color} size={24} strokeWidth={1.8} />
                      <T bold={x === route} color={color} size={11}>
                        {labels[x] ?? x}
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
    </Theme.Provider>
  )
}
async function shareExport() {
  const { share } = await import('./device')
  await share(await api('export'))
}
export default function App() {
  const [loaded, error] = useFonts({
    Chakra: require('@expo-google-fonts/chakra-petch/700Bold/ChakraPetch_700Bold.ttf'),
    ChakraItalic: require('@expo-google-fonts/chakra-petch/700Bold_Italic/ChakraPetch_700Bold_Italic.ttf'),
    Plex: require('@expo-google-fonts/ibm-plex-mono/500Medium/IBMPlexMono_500Medium.ttf'),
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
