import React, { useState, useRef, useEffect } from 'react'
import { AppState, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { Counter, measure, exercises, type Exercise, type Sample } from '../../packages/pose'
import { api, type Props } from './client'
import { T, Title, Note, Btn, Field, Choices, Card, green, gray, between } from './ui'
import Tracker from './Camera'
export function Training({ s, save, run, go }: Props) {
  const [ex, X] = useState<Exercise>(s.plan.exercise),
    [effort, E] = useState('Steady'),
    [count, C] = useState(''),
    [ticket, K] = useState(''),
    [paused, P] = useState(false),
    [manual, M] = useState(false),
    [clock, L] = useState(0)
  const counter = useRef(new Counter(ex)),
    frames = useRef<Sample[]>([]),
    started = useRef(0)
  const c = counter.current,
    target = s.plan.targets[ex],
    unit = ex === 'Plank' ? 'seconds' : 'reps'
  useEffect(() => {
    if (!ticket) return
    const sub = AppState.addEventListener('change', (a) => {
      if (a !== 'active') P(true)
    })
    const timer = setInterval(() => {
      if (Date.now() - started.current > 25 * 60000) P(true)
    }, 1000)
    return () => {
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
        <Title>
          {ex} · {target} {unit}
        </Title>
        {!paused && (
          <Tracker
            receive={(points, aspect) => {
              const t = Date.now() - started.current
              if (t - c.last < 80) return
              const frame = measure(points, ex, t, aspect)
              frames.current.push(frame)
              c.feed(frame)
              L(t)
            }}
          />
        )}
        <Card>
          <View style={between}>
            <T size={32} bold>
              {c.count} / {target}
            </T>
            <Note>
              {Math.floor(clock / 1000)} s · {c.invalid} partial
            </Note>
          </View>
          <T color={green}>{paused ? 'Paused' : c.hint}</T>
          {c.count >= target && <Note>Target complete. Counting continues until you finish.</Note>}
          <Choices items={['Easy', 'Steady', 'Hard', 'Pain']} value={effort} set={E} />
          <Btn ghost on={() => P(!paused)}>
            {paused ? 'Resume' : 'Pause'}
          </Btn>
          <Btn
            disabled={!clock}
            on={() => {
              P(true)
              save('finish', { exercise: ex, ticket, effort, frames: frames.current }, 'Session summary')
            }}
          >
            Finish session
          </Btn>
          <Btn ghost on={() => K('')}>
            Cancel session
          </Btn>
        </Card>
      </>
    )
  return (
    <>
      <Card>
        <Note>
          DAY {s.n} · {s.p.profile.path.toUpperCase()}
        </Note>
        <Title>{s.plan.exercise} today</Title>
        <T>Choose a comfortable variation. Stop if you feel pain.</T>
        <Choices items={[...exercises]} value={ex} set={(v) => X(v as Exercise)} />
      </Card>
      <Card>
        <Title>
          {ex} · {target} {unit}
        </Title>
        <Svg viewBox="0 0 310 126" width="100%" height={130}>
          <Path d="M6 112 H304 M46 68 L265 10 M46 68 L265 108" stroke="#43484a" strokeDasharray="5 5" />
          <Rect x={25} y={48} width={18} height={35} rx={4} stroke={green} strokeWidth={2} />
          <Circle cx={34} cy={56} r={2} fill={green} />
          <Path d="M34 83V112 M15 112L34 85L53 112" stroke={gray} strokeWidth={2} />
          <Circle cx={ex === 'Squat' ? 231 : 156} cy={ex === 'Squat' ? 25 : 61} r={10} fill={green} />
          <Path
            d={
              ex === 'Squat'
                ? 'M226 40L203 72L242 74L229 108H247 M226 41H270'
                : 'M172 67L224 84L277 106V111 M175 69L163 92L180 109H193'
            }
            stroke={green}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
        <T>
          {ex === 'Squat'
            ? 'Stand tall. Bend your knees and sit back comfortably, then stand.'
            : ex === 'Plank'
              ? 'Support yourself on forearms and toes. Keep shoulders, hips and ankles aligned.'
              : 'Begin in a high plank. Bend the elbows and lower comfortably, then press back up.'}
        </T>
        <Note>
          Set your phone sideways to your movement, upright on a stable stand about 2–3 m away. Fit your
          whole body in view. Hold the starting position for three seconds.
        </Note>
        <Note>
          Experimental. Video stays here. Joint angles and timing go to your server when you finish.
          Sessions pause at 25 minutes.
        </Note>
        <Btn
          on={() =>
            run(async () => {
              const r = await api('ticket', { exercise: ex })
              counter.current = new Counter(ex)
              frames.current = []
              started.current = Date.now()
              L(0)
              P(false)
              K(r.ticket)
            })
          }
        >
          Start camera session
        </Btn>
        <Btn ghost on={() => M(!manual)}>
          Manual log
        </Btn>
        {manual && (
          <>
            <Note>Personal history only. No verified credit.</Note>
            <Field title={unit} value={count} set={C} number />
            <Choices items={['Easy', 'Steady', 'Hard', 'Pain']} value={effort} set={E} />
            <Btn on={() => save('manual', { count: +count, effort, exercise: ex }, 'Session summary')}>
              Save training
            </Btn>
          </>
        )}
        <Btn ghost on={() => go('Recovery')}>
          I need a rest day
        </Btn>
      </Card>
    </>
  )
}
