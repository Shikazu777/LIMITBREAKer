import React, { useState } from 'react'
import { View } from 'react-native'
import { tasks, sessions, type Session } from '../../packages/rules'
import { exercises } from '../../packages/pose'
import {
  T,
  Title,
  Note,
  Btn,
  Field,
  Choices,
  Card,
  Bar,
  Item,
  Tap,
  Reveal,
  useTheme,
  Label,
  line,
  between,
} from './ui'
import { api, type Props } from './client'
import { advice, classify } from '../../packages/coach'
const food: Record<string, [number, number]> = {
  Dal: [116, 9],
  Rice: [130, 3],
  Roti: [297, 11],
  Curd: [61, 3],
  Egg: [155, 13],
  Chickpeas: [164, 9],
}
export function Meals({ s, save }: Props) {
  const [name, N] = useState('Dal'),
    [portion, P] = useState('100'),
    [kcal, K] = useState('116'),
    [protein, G] = useState('9'),
    [edit, E] = useState('')
  function estimate(x: string, g: string) {
    const f = food[x]
    N(x)
    P(g)
    if (f) {
      K(String(Math.round((f[0] * +g) / 100)))
      G(String(Math.round((f[1] * +g) / 100)))
    }
  }
  const total = s.day.meals.reduce((a, m) => a + m.kcal, 0)
  return (
    <>
      <Card>
        <Title>
          {s.day.meals.length} meals · ~{total} kcal
        </Title>
        {s.day.meals.map((m) => (
          <Item
            key={m.id}
            name={m.name}
            sub={m.portion + ' g · ' + m.kcal + ' kcal · ' + m.protein + ' g protein'}
            on={() => {
              N(m.name)
              K(String(m.kcal))
              P(m.portion)
              G(String(m.protein))
              E(m.id)
            }}
          />
        ))}
      </Card>
      <Card>
        <Title>{edit ? 'Correct this meal' : 'Log a meal'}</Title>
        <Choices
          items={[...Object.keys(food), 'Other']}
          value={food[name] ? name : 'Other'}
          set={(x) => {
            if (x === 'Other') {
              N('')
              K('')
              G('')
            } else estimate(x, portion)
          }}
        />
        <Field
          title="Food"
          value={name}
          set={(x) => {
            N(x)
            K('')
            G('')
          }}
        />
        <Field title="Portion in grams" value={portion} set={(v) => estimate(name, v)} number />
        <Note>
          Rough estimates for plain foods. Recipes vary. Adjust both values for the whole portion before
          saving.
        </Note>
        <Field title="Calories (kcal)" value={kcal} set={K} number />
        <Field title="Protein (g)" value={protein} set={G} number />
        <Btn
          disabled={!name || !(+portion > 0) || !kcal || !protein}
          on={async () => {
            if (await save('meal', { name, portion, kcal: +kcal, protein: +protein, edit })) {
              E('')
              estimate('Dal', '100')
            }
          }}
        >
          {edit ? 'Save correction' : 'Confirm meal'}
        </Btn>
      </Card>
      <Note>Participation earns credit. You never need to eat less to win.</Note>
    </>
  )
}
export function Quest({ s, save, route }: Props & { route: string }) {
  const [review, R] = useState('Good')
  const [km, setKm] = useState(s.day.walkMetres ? String(s.day.walkMetres / 1000) : '')
  const water = route === 'Water',
    i = water ? 2 : tasks.indexOf(route)
  return (
    <Card>
      <Title>{water ? s.day.water + ' ml logged' : tasks[i]}</Title>
      {water && <Bar value={s.day.water / 20} />}
      <T>
        {
          [
            '',
            '',
            'The 2 L marker is an example. Follow your own hydration needs.',
            'Gently roll your shoulders or stretch within a comfortable range.',
            'Take an easy walk or choose accessible, comfortable movement.',
            'Rest quietly. If you feel unwell, switch today’s movement tasks to adapted rest.',
            'Give yourself a few screen-free minutes before sleep.',
            'How do you feel today?',
          ][i]
        }
      </T>
      {i === 4 && !s.day.recovery && !s.plan.rest && (
        <>
          <Field title="Total walked today (km)" value={km} set={setKm} />
          <Note>
            Optional self-report. 5 km is a reference only. Mark comfortable movement complete at any
            distance.
          </Note>
          <Btn
            ghost
            disabled={!/^\d{1,3}([.,]\d{1,3})?$/.test(km)}
            on={() => save('walk', { metres: Math.round(Number(km.replace(',', '.')) * 1000) }, 'Home')}
          >
            Save distance
          </Btn>
        </>
      )}
      {i === 7 && <Choices items={['Good', 'Tired', 'Unwell', 'Pain']} value={review} set={R} />}
      {(review === 'Pain' || review === 'Unwell') && (
        <Note>Stop exercise. Consider getting medical advice. Tomorrow will be a recovery day.</Note>
      )}
      <Btn
        disabled={s.day.done.includes(i)}
        on={() => (water ? save('water') : save('quest', { index: i, review }, 'Home'))}
      >
        {s.day.done.includes(i) ? 'Completed' : water ? 'Log 250 ml' : 'Mark complete'}
      </Btn>
      {i === 5 && !s.day.recovery && (
        <Btn ghost on={() => save('rest', {}, 'Home')}>
          Switch to adapted rest
        </Btn>
      )}
    </Card>
  )
}
function TrainingRecord({ r, index }: { r: Session; index: number }) {
  const [open, setOpen] = useState(false)
  const { ink } = useTheme()
  const result = r.receipt
  return (
    <View style={{ ...line, paddingTop: 7 }}>
      <Tap on={() => setOpen(!open)} expanded={open} style={between}>
        <View style={{ flex: 1 }}>
          <T bold>
            {r.exercise} · Set {index + 1}
          </T>
          <Note>
            {r.verified ? 'Verified' : 'Unverified'} · {r.effort}
          </Note>
        </View>
        <T>
          {r.count} / {r.target} {r.exercise === 'Plank' ? 's' : 'reps'}
        </T>
        <T color={ink}>{open ? '−' : '+'}</T>
      </Tap>
      {open && (
        <Reveal>
          <Note>
            {new Date(r.at).toLocaleTimeString()} ·{' '}
            {r.duration
              ? Math.round(r.duration / 1000) + ' s · ' + r.quality + '% usable frames'
              : 'Manual entry'}
          </Note>
          {result && (
            <T size={14}>
              +{result.xp} XP {result.record ? '· Personal record' : ''}
            </T>
          )}
          {result?.gains.map((g) => (
            <Note key={g.name}>
              {g.name} +{g.amount} ·{' '}
              {g.parts
                .map((x) => (typeof x === 'string' ? x : x.name + ' +' + x.amount + ' XP'))
                .join(', ')}
            </Note>
          ))}
        </Reveal>
      )}
    </View>
  )
}
export function Progress({ s, go }: Props) {
  const days = [...s.p.trialDays, ...s.p.days],
    records = sessions(days)
  return (
    <>
      <Note>
        {records.length} verified sessions · {days.filter((d) => d.done.includes(5)).length} recovery
        days
      </Note>
      <Card>
        <Title>Personal records</Title>
        {exercises.map((x, i) => {
          const arr = records.filter((r) => r.exercise === x)
          return (
            <View key={x} style={between}>
              <View>
                <T>{x}</T>
                <Note>
                  {['Legs', 'Upper body', 'Core'][i]} · {arr.length} sessions
                </Note>
              </View>
              <T bold>
                {arr.length ? Math.max(...arr.map((a) => a.count)) + (i === 2 ? ' s' : ' reps') : '—'}
              </T>
            </View>
          )
        })}
      </Card>
      <Card>
        <Title>Muscle exposure</Title>
        {exercises.map((movement, i) => {
          const sets = records.filter((r) => r.exercise === movement).length
          return (
            <View key={movement} style={{ gap: 5 }}>
              <View style={between}>
                <T size={14}>{['Quads & glutes', 'Chest & triceps', 'Core'][i]}</T>
                <Label>{sets} sets</Label>
              </View>
              <Bar value={(100 * sets) / Math.max(1, records.length)} />
            </View>
          )
        })}
        <Note>Share of verified sets by primary muscle group. This measures participation only.</Note>
      </Card>
      <Title>Training history</Title>
      {!days.some((d) => d.sessions.length) && <Btn on={() => go('Train')}>Start training</Btn>}
      {days
        .slice()
        .reverse()
        .map(
          (d) =>
            d.sessions.length > 0 && (
              <Card key={d.at} style={{ gap: 5 }}>
                <Label>
                  {new Date(d.at).toLocaleDateString()} · Day {d.n}
                </Label>
                {d.sessions.map((r, i) => (
                  <TrainingRecord key={r.id} r={r} index={i} />
                ))}
              </Card>
            ),
        )}
    </>
  )
}
export function Coach({ s, run }: Props) {
  const [q, Q] = useState(''),
    [answer, A] = useState(''),
    [source, S] = useState('Local rules')
  const ask = (x: string) => {
    S('Local rules')
    A(advice(s.p, s.n, classify(x)))
  }
  return (
    <Card>
      <Title>Coach · {s.p.profile.name}</Title>
      <Note>{source} · suggestions based on your logs</Note>
      <T>{answer || advice(s.p, s.n, 'Training')}</T>
      <Choices items={['Today', 'Nutrition', 'Weekly review']} value="" set={ask} />
      <Field title="Ask about training, meals or progress" value={q} set={Q} />
      <Note>Your question goes to the local API for topic selection. Avoid personal identifiers.</Note>
      <Btn
        disabled={!q.trim()}
        on={() =>
          run(async () => {
            const result = await api('coach', { question: q })
            S(result.source)
            A(advice(s.p, s.n, result.topic))
            Q('')
          })
        }
      >
        Ask coach
      </Btn>
    </Card>
  )
}
