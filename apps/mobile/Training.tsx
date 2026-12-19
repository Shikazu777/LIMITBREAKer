import { practice, suggestions, sessionsToday, sessionLimit } from '../../packages/practice'
import { Corners, glow } from './Glass'
import { monoBold } from './theme'
import { Brand, Frame, white, center } from './ui'
import React, { useState, useRef, useEffect } from 'react'
import { AppState, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { Counter, measure, exercises, type Exercise, type Sample } from '../../packages/pose'
import { api, type Props } from './client'
import {
  T,
  Title,
  Note,
  Btn,
  Field,
  Choices,
  Sections,
  Card,
  Head,
  Label,
  Tap,
  Metric,
  Window,
  useTheme,
  gray,
  between,
  row,
  line,
} from './ui'
import Tracker from './Camera'
import { Timer, ScanLine } from 'lucide-react-native'
function RestTimer() {
  const [end, E] = useState(0),
    [left, L] = useState(0),
    { ink } = useTheme()
  useEffect(() => {
    if (!end) return
    const refresh = () => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      L(seconds)
      if (!seconds) E(0)
    }
    refresh()
    const t = setInterval(refresh, 500)
    return () => clearInterval(t)
  }, [end])
  return (
    <View style={{ ...row, ...line, paddingTop: 4 }}>
      <Timer size={16} color={ink} />
      <View style={{ flex: 1 }}>
        <T size={14}>Rest timer</T>
      </View>
      <Head color={ink} size={17}>
        {end && left < 60 ? '0:' + String(left).padStart(2, '0') : '1:00'}
      </Head>
      <Tap on={() => E(end ? 0 : Date.now() + 60000)} style={{ paddingHorizontal: 6 }}>
        <Label color={ink}>{end ? 'Reset' : 'Start'}</Label>
      </Tap>
    </View>
  )
}
export function Training({ s, save, run, go, initial, onCapture }: Props & { initial?: Exercise }) {
  const { ink, accent } = useTheme()
  const [ex, X] = useState<Exercise>(initial ?? s.plan.exercise),
    [effort, E] = useState('Steady'),
    [count, C] = useState(''),
    [ticket, K] = useState(''),
    [paused, P] = useState(false),
    [expired, expire] = useState(false),
    [movement, choose] = useState<string>(suggestions[s.p.profile.path] ?? practice[0][0]),
    [setup, showSetup] = useState(false),
    [tab, setTab] = useState('Camera'),
    [clock, L] = useState(0)
  const counter = useRef(new Counter(ex)),
    frames = useRef<Sample[]>([]),
    started = useRef(0)
  const history = [...s.p.trialDays, ...s.p.days]
    .flatMap((d) => d.sessions)
    .filter((r) => r.exercise === ex)
  const best = Math.max(0, ...history.filter((r) => r.verified).map((r) => r.count))
  const c = counter.current,
    target = s.plan.targets[ex],
    unit = ex === 'Plank' ? 'seconds' : 'reps',
    limitReached = sessionsToday(s.day) >= sessionLimit
  useEffect(() => {
    if (ticket && (s.day.recovery || s.plan.rest)) K('')
  }, [s.day.recovery, s.plan.rest, ticket])
  useEffect(() => {
    if (!ticket) return
    onCapture?.(true)
    const sub = AppState.addEventListener('change', (a) => {
      if (a !== 'active') P(true)
    })
    const timer = setInterval(() => {
      if (Date.now() - started.current > 25 * 60000) {
        P(true)
        expire(true)
      }
    }, 1000)
    return () => {
      onCapture?.(false)
      sub.remove()
      clearInterval(timer)
    }
  }, [ticket])
  if (s.day.recovery || s.plan.rest)
    return (
      <Card>
        <Title>Take a recovery day</Title>
        <T>
          Skip strenuous activity. Rest comfortably and check in when ready. Seek qualified care for pain
          or injury.
        </T>
        <Btn disabled={s.day.recovery} on={() => save('rest', {}, 'Home')}>
          {s.day.recovery ? 'Rest logged' : 'Log adapted rest'}
        </Btn>
      </Card>
    )
  if (ticket)
    return (
      <>
        <View style={{ ...row, justifyContent: 'space-between' }}>
          <Brand />
          <Label size={10} style={{ flex: 1, textAlign: 'right' }}>
            [ Live CV verification ]
          </Label>
        </View>
        <View style={between}>
          <Label style={{ flex: 1 }} color={white} size={13}>
            [ Exercise: {ex} ]
          </Label>
          <Label>
            [ Target: {target} {unit} ]
          </Label>
        </View>
        <Frame style={{ gap: 8 }}>
          <View style={between}>
            <Label color={ink} style={{ flex: 1 }}>
              {paused ? 'Paused' : c.hint}
            </Label>
            <Label>
              {ex === 'Squat' ? 'Knee' : ex === 'Push-up' ? 'Elbow' : 'Hip'}{' '}
              {paused || !c.filtered ? '—' : Math.round(c.filtered) + '°'}
            </Label>
          </View>
          {!paused ? (
            <View>
              <Tracker
                receive={(points, aspect) => {
                  const t = Date.now() - started.current
                  if (t - c.last < 85 || t > 1500000 || frames.current.length >= 18000) return
                  const frame = measure(points, ex, t, aspect)
                  frames.current.push(frame)
                  c.feed(frame)
                  L(t)
                }}
              />
              <Corners inset={4} />
            </View>
          ) : (
            <RestTimer />
          )}
          <View style={{ ...center, gap: 3 }}>
            <T size={40} style={{ fontFamily: monoBold, ...glow }} color={ink}>
              {c.count} / {target}{' '}
              <Label color={ink} size={17}>
                {unit}
              </Label>
            </T>
            {c.count > target && (
              <Label size={15} color={ink}>
                [ +{c.count - target} EXTRA ]
              </Label>
            )}
            <Label size={10}>
              {Math.floor(clock / 1000)} s • {c.invalid} partial •{' '}
              {paused ? 'Paused' : 'Continuous counting'}
            </Label>
          </View>
        </Frame>
        <Choices
          items={['Easy', 'Steady', 'Hard', 'Pain']}
          value={effort}
          set={(v) => {
            E(v)
            if (v === 'Pain') P(true)
          }}
        />
        <View style={row}>
          <View style={{ flex: 1 }}>
            <Btn ghost disabled={expired || effort === 'Pain'} on={() => P(!paused)}>
              {paused ? 'Resume' : 'Pause'}
            </Btn>
          </View>
          <View style={{ flex: 1.45 }}>
            <Btn
              disabled={!clock}
              on={() => {
                P(true)
                save(
                  'finish',
                  { exercise: ex, ticket, effort, frames: frames.current },
                  'Session summary',
                )
              }}
            >
              Finish session
            </Btn>
          </View>
        </View>
        {expired && <Note>25-minute capture limit reached. Finish to save your set.</Note>}
        {effort === 'Pain' && <Note>Stop training now and seek appropriate care.</Note>}
        <Tap style={center} on={() => K('')}>
          <T>Cancel session</T>
        </Tap>
      </>
    )
  return (
    <>
      <View style={between}>
        <Label color={white} size={16} strong>
          [ TRAINING ]
        </Label>
        <Label color={ink}>
          Day {s.n} · {s.p.profile.path}
        </Label>
      </View>
      <Choices items={[...exercises]} value={ex} set={(v) => X(v as Exercise)} />
      <Frame>
        <View style={between}>
          <Head size={25}>{ex}</Head>
          <Label color={ink}>{ex === s.plan.exercise ? 'Assigned' : 'Alternative'}</Label>
        </View>
        <View style={row}>
          <Metric name="Target" value={target + ' ' + unit} color={ink} />
          <Metric name="Best" value={best ? best + ' ' + unit : '—'} />
          <Metric name="Sets today" value={s.day.sessions.filter((r) => r.exercise === ex).length} />
        </View>
        <Note>
          {ex === 'Plank'
            ? 'Endurance · Conditioning'
            : ex === 'Squat'
              ? 'Strength · Conditioning · Agility'
              : 'Strength · Conditioning'}{' '}
          · Assigned today: {s.plan.exercise}
        </Note>
        <RestTimer />
      </Frame>
      <Sections
        items={['Camera', 'Manual log', 'Guided', 'Sets']}
        value={tab}
        set={(v) => {
          setTab(v)
          C('')
        }}
      />
      {tab === 'Camera' && (
        <Card>
          <View style={row}>
            <ScanLine size={18} color={ink} />
            <Head size={17}>Camera verification</Head>
          </View>
          <Tap on={() => showSetup(!setup)} expanded={setup} style={{ ...between, ...line }}>
            <T size={14}>Camera positioning</T>
            <T color={ink}>{setup ? '−' : '+'}</T>
          </Tap>
          {setup && (
            <Svg viewBox="0 0 310 126" width="100%" height={96}>
              <Path
                d="M6 112 H304 M46 68 L265 10 M46 68 L265 108"
                stroke="#43484a"
                strokeDasharray="5 5"
              />
              <Rect x={25} y={48} width={18} height={35} rx={4} stroke={accent} strokeWidth={2} />
              <Circle cx={34} cy={56} r={2} fill={accent} />
              <Path d="M34 83V112 M15 112L34 85L53 112" stroke={gray} strokeWidth={2} />
              <Circle
                cx={ex === 'Squat' ? 231 : 156}
                cy={ex === 'Squat' ? 25 : 61}
                r={10}
                fill={accent}
              />
              <Path
                d={
                  ex === 'Squat'
                    ? 'M226 40L203 72L242 74L229 108H247 M226 41H270'
                    : 'M172 67L224 84L277 106V111 M175 69L163 92L180 109H193'
                }
                stroke={accent}
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          )}
          <T>
            {ex === 'Squat'
              ? 'Stand tall. Bend your knees and sit back comfortably, then stand.'
              : ex === 'Plank'
                ? 'Support yourself on forearms and toes. Keep shoulders, hips and ankles aligned.'
                : 'Begin in a high plank. Bend the elbows and lower comfortably, then press back up.'}
          </T>
          <Note>
            Stand side-on, 2–3 m from an upright phone. Show your whole body and hold still for three
            seconds.
          </Note>
          <Note>
            Stop for pain. Video stays on device. Angles and timing go to the server. Auto-pause at 25
            min.
          </Note>
          {limitReached && <Note>Daily session limit (8) reached.</Note>}
          <Btn
            disabled={limitReached}
            on={() =>
              run(async () => {
                const r = await api('ticket', { exercise: ex })
                counter.current = new Counter(ex)
                frames.current = []
                started.current = Date.now()
                L(0)
                P(false)
                expire(false)
                K(r.ticket)
              })
            }
          >
            Start camera session
          </Btn>
        </Card>
      )}
      {tab === 'Manual log' && (
        <Card>
          <Title>Manual log</Title>
          <Note>Personal history only. No verified credit.</Note>
          <Field title={unit} value={count} set={C} number />
          <Choices items={['Easy', 'Steady', 'Hard', 'Pain']} value={effort} set={E} />
          {limitReached && <Note>Daily session limit (8) reached.</Note>}
          <Btn
            disabled={limitReached}
            on={() => save('manual', { count: +count, effort, exercise: ex }, 'Session summary')}
          >
            Save training
          </Btn>
        </Card>
      )}
      {tab === 'Guided' && (
        <Window title="Guided practice">
          <Note>
            Optional personal log. No camera verification, XP or cashback. Each log uses one daily
            session.
          </Note>
          <Choices
            items={practice.map(([name]) => name)}
            value={movement}
            set={(name) => {
              choose(name)
              C('')
            }}
          />
          <Label color={ink}>{practice.find(([name]) => name === movement)?.[1]}</Label>
          <T>{practice.find(([name]) => name === movement)?.[2]}</T>
          <Note>Use a comfortable range. Stop for pain.</Note>
          <Field title="Practice reps" value={count} set={C} number />
          <Choices items={['Easy', 'Steady', 'Hard', 'Pain']} value={effort} set={E} />
          <Btn
            disabled={limitReached}
            on={async () => {
              if (await save('practice', { exercise: movement, count: +count, effort })) {
                C('')
                setTab('Sets')
              }
            }}
          >
            {limitReached ? 'Daily limit reached' : 'Save practice'}
          </Btn>
        </Window>
      )}
      {tab === 'Sets' && (
        <Card>
          <Title>Guided history</Title>
          {[...s.p.trialDays, ...s.p.days]
            .flatMap((d) => d.practice ?? [])
            .slice(-5)
            .reverse()
            .map((x) => (
              <Note key={x.at}>
                {new Date(x.at).toLocaleDateString()} · {x.exercise} × {x.count} · {x.effort}
              </Note>
            ))}
          <Title>Recent sets</Title>
          {!history.length && <Note>No sets logged for this exercise.</Note>}
          {history
            .slice(-5)
            .reverse()
            .map((r) => (
              <View key={r.id} style={{ ...between, ...line, paddingTop: 8 }}>
                <Note>{new Date(r.at).toLocaleDateString()}</Note>
                <Label color={r.verified ? ink : gray}>{r.verified ? 'Verified' : 'Unverified'}</Label>
                <T bold>
                  {r.count} / {r.target}
                </T>
              </View>
            ))}
          <Btn ghost on={() => go('Records')}>
            Training history
          </Btn>
        </Card>
      )}
      <Btn ghost on={() => go('Recovery')}>
        I need a rest day
      </Btn>
    </>
  )
}
