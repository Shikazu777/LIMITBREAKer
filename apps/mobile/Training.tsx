import { ExerciseMuscles } from './ExerciseMuscles'
import { Demo } from './Library'
import { ScanLine, Timer } from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import { AppState, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { Counter, exercises, measurePose, type Exercise, type Sample } from '../../packages/pose'
import { sessionLimit, sessionsToday } from '../../packages/practice'
import Tracker from './Camera'
import { api, type Props } from './client'
import {
  Btn,
  Card,
  Choices,
  Dot,
  Frame,
  Head,
  Label,
  Metric,
  Note,
  Sections,
  T,
  Tap,
  Title,
  between,
  border,
  center,
  gray,
  line,
  row,
  usePageHeight,
  useTheme,
} from './ui'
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
export function Training({
  s,
  save,
  run,
  go,
  initial,
  onCapture,
  scope = 'Training',
}: Props & { scope?: string; initial?: Exercise }) {
  const { ink, accent } = useTheme()
  const [ex, X] = useState<Exercise>(initial ?? s.plan.exercise),
    [effort, E] = useState('Steady'),
    [ticket, K] = useState(''),
    [paused, P] = useState(false),
    [expired, expire] = useState(false),
    [setup, showSetup] = useState(false),
    [tab, setTab] = useState('Camera'),
    [clock, L] = useState(0)
  const [repeat, agree] = useState(false)
  const sending = useRef(false)
  const counter = useRef(new Counter(ex)),
    frames = useRef<Sample[]>([]),
    started = useRef(0)
  const history = [...s.p.trialDays, ...s.p.days]
    .flatMap((d) => d.sessions)
    .filter((r) => r.exercise === ex)
  const best = Math.max(0, ...history.filter((r) => r.verified).map((r) => r.count))
  const marker = useRef<{ side: number; joint: number; angle: number } | undefined>(undefined)
  const c = counter.current,
    target =
      (scope === 'Boss'
        ? s.day.raid?.stages[s.day.raid.stage]?.target
        : s.day.opportunities?.find((q) => q.key === scope)?.target) ?? s.plan.targets[ex],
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
  async function submit() {
    if (sending.current || !ticket) return
    sending.current = true
    P(true)
    const ok = await save(
      'finish',
      { exercise: ex, ticket, effort, frames: frames.current, scope },
      scope === 'Boss' ? 'Story' : 'Session summary',
    )
    if (!ok) sending.current = false
  }
  useEffect(() => {
    // Quests and raids still submit on target. Free sets can continue until Finish Session.
    if (scope !== 'Training' && ticket && !paused && c.count >= target && c.good / c.frames >= 0.65)
      void submit()
  }, [clock])
  const page = usePageHeight(false, 0)
  if (s.day.recovery || s.plan.rest)
    return (
      <Card>
        <Title>Take a recovery day</Title>
        <T>
          Skip strenuous activity. Rest comfortably and check in when ready. Seek qualified care for pain
          or injury.
        </T>
        <Btn ghost on={() => go('Library')}>
          Exercise library
        </Btn>
      </Card>
    )
  const movementLabel = ex === 'Plank' ? ex : ex + 's'
  if (ticket)
    return (
      <>
        <View style={{ gap: 18, minHeight: page, justifyContent: 'space-evenly' }}>
          <View style={between}>
            <Label size={13}>Limitbreak</Label>
            <View style={row}>
              <Dot />
              <Label>{paused ? 'Paused' : 'Live camera'}</Label>
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <Head size={31}>{movementLabel}</Head>
            <Note>
              Target: {target} {unit} • {paused ? 'Paused' : c.hint}
            </Note>
          </View>
          {paused ? (
            <RestTimer />
          ) : (
            <View style={{ borderWidth: 1, borderColor: border, borderRadius: 15, overflow: 'hidden' }}>
              <Tracker
                marker={marker.current}
                receive={(points, aspect, world) => {
                  const t = Date.now() - started.current
                  if (t - c.last < 85 || t > 1500000 || frames.current.length >= 18000) return
                  const { sample: frame, side, joint } = measurePose(points, ex, t, aspect, world)
                  frames.current.push(frame)
                  c.feed(frame)
                  marker.current =
                    frame[3] >= 65 && c.filtered > 0
                      ? { side, joint, angle: Math.round(c.filtered) }
                      : undefined
                  L(t)
                }}
              />
            </View>
          )}
          <View style={{ ...center, gap: 6, marginVertical: 9 }}>
            <Head size={64}>
              {c.count} / {target}
            </Head>
            <T color={gray}>
              {movementLabel} •{' '}
              {c.count > target ? (
                <T color={ink}>+{c.count - target} extra</T>
              ) : (
                Math.max(0, target - c.count) + ' remaining'
              )}
              {c.invalid ? '  •  ' + c.invalid + ' partial' : ''}
            </T>
            <Note>
              {Math.floor(clock / 1000)}s · visibility {frames.current.at(-1)?.[3] ?? 0}%
            </Note>
          </View>
          <View style={{ ...center, gap: 4 }}>
            <Tap
              style={{
                ...center,
                minHeight: 49,
                borderRadius: 30,
                backgroundColor: accent,
                paddingHorizontal: 26,
              }}
              on={submit}
              disabled={!frames.current.length || effort === 'Pain'}
            >
              <T bold size={16}>
                Finish Session
              </T>
            </Tap>
            <Tap style={center} disabled={expired || effort === 'Pain'} on={() => P(!paused)}>
              <T color={gray}>{paused ? 'Resume' : 'Pause'}</T>
            </Tap>
          </View>
        </View>
        <Choices
          items={['Easy', 'Steady', 'Hard', 'Pain']}
          value={effort}
          set={(v) => {
            E(v)
            if (v === 'Pain') P(true)
          }}
        />
        {expired && <Note>25-minute capture limit reached. Finish to save your set.</Note>}
        {effort === 'Pain' && <Note>Stop training now and seek appropriate care.</Note>}
        <Tap
          style={center}
          on={() => {
            K('')
            if (effort === 'Pain') save('rest', { scope: 'Medical' }, 'Home')
            else if (scope === 'Boss') save('stopRaid', {}, 'Story')
          }}
        >
          <T>Stop immediately</T>
        </Tap>
        <ExerciseMuscles key={ex} name={ex} />
      </>
    )
  return (
    <>
      <View style={between}>
        <Head size={27}>Training</Head>
        <Tap on={() => go('Library')}>
          <Label color={ink}>Library</Label>
        </Tap>
        <Label color={ink}>
          Day {s.n} · {s.p.profile.path}
        </Label>
      </View>
      {scope === 'Training' && (
        <Choices
          items={[...exercises]}
          value={ex}
          set={(v) => {
            agree(false)
            X(v as Exercise)
          }}
        />
      )}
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
        items={['Camera', 'Sets']}
        value={tab}
        set={(v) => {
          setTab(v)
        }}
      />
      {tab === 'Camera' && (
        <Card>
          <View style={row}>
            <ScanLine size={18} color={ink} />
            <Head size={17}>Camera verification</Head>
          </View>
          <Demo name={ex} />
          <ExerciseMuscles key={ex} name={ex} />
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
            Keep the phone upright, 2–3 m away. Face any direction and hold still for three seconds. Keep
            your whole body in frame. If joints overlap, turn slightly.
          </Note>
          <Note>
            Stop for pain. Video stays on device. Angles and timing go to the server. Auto-pause at 25
            min.
          </Note>
          {limitReached && <Note>Daily session limit (8) reached.</Note>}
          {scope === 'Training' &&
          !repeat &&
          s.day.sessions.some((r) => r.exercise === ex && r.verified && r.count >= r.target) ? (
            <>
              <Title>Additional training</Title>
              <Note>
                You have already completed this exercise today. Repeats pay no extra cashback. XP is
                capped.
              </Note>
              <Btn on={() => agree(true)}>Continue Training</Btn>
              <Btn ghost on={() => go('Home')}>
                Cancel
              </Btn>
            </>
          ) : (
            <Btn
              disabled={limitReached}
              on={() =>
                run(async () => {
                  const r = await api('ticket', { exercise: ex, scope })
                  counter.current = new Counter(ex)
                  frames.current = []
                  marker.current = undefined
                  started.current = Date.now()
                  L(0)
                  E('Steady')
                  P(false)
                  expire(false)
                  K(r.ticket)
                })
              }
            >
              Start camera session
            </Btn>
          )}
        </Card>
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
      <Btn ghost on={() => go('Home')}>
        I need a rest day
      </Btn>
    </>
  )
}
