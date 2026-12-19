import React, { useState } from 'react'
import { View } from 'react-native'
import { tasks, sessions, type Session } from '../../packages/rules'
import { exercises } from '../../packages/pose'
import {
  foods,
  foodCategories,
  scaleFood,
  mealInsights,
  type FoodCategory,
} from '../../packages/nutrition'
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
  row,
} from './ui'
import { api, type Props } from './client'
import { advice, classify } from '../../packages/coach'
export function Meals({ s, save }: Props) {
  const { ink } = useTheme()
  const [cat, setCat] = useState<FoodCategory | 'All'>('All')
  const [name, N] = useState('Dal'),
    [portion, P] = useState('100'),
    [kcal, K] = useState('116'),
    [protein, G] = useState('9'),
    [carbs, setCarbs] = useState('20'),
    [fat, setFat] = useState('1'),
    [edit, E] = useState('')
  const [query, search] = useState('')
  const recent = [...s.p.trialDays, ...s.p.days]
    .flatMap((d) => d.meals)
    .reverse()
    .filter((m, i, list) => list.findIndex((x) => x.name === m.name) === i)
    .slice(0, 4)
  const selectedFood = foods.find((f) => f.name === name)
  function estimate(x: string, g: string) {
    const f = foods.find((item) => item.name === x)
    N(x)
    P(g)
    if (f) {
      const scaled = scaleFood(f, +g || 0)
      K(String(scaled.kcal))
      G(String(scaled.protein))
      setCarbs(String(scaled.carbs))
      setFat(String(scaled.fat))
    }
  }
  const visibleFoods = foods
    .filter(
      (f) =>
        (cat === 'All' || f.category === cat) &&
        f.name.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .map((f) => f.name)
  const totalKcal = s.day.meals.reduce((a, m) => a + m.kcal, 0)
  const totalProtein = s.day.meals.reduce((a, m) => a + m.protein, 0)
  const totalCarbs = s.day.meals.reduce((a, m) => a + (m.carbs ?? 0), 0)
  const totalFat = s.day.meals.reduce((a, m) => a + (m.fat ?? 0), 0)
  const insights = mealInsights([...s.p.trialDays, ...s.p.days], s.n, s.p.paid)
  return (
    <>
      <Card>
        <View style={between}>
          <Title>
            {s.day.meals.length} meals · ~{totalKcal} kcal
          </Title>
          <Label color={ink}>{totalProtein} g protein</Label>
        </View>
        {(totalCarbs > 0 || totalFat > 0) && (
          <Note>
            Carbs ~{totalCarbs} g · Fat ~{totalFat} g
          </Note>
        )}
        {s.day.meals.map((m) => (
          <Item
            key={m.id}
            name={m.name}
            sub={
              m.portion +
              ' g · ' +
              m.kcal +
              ' kcal · ' +
              m.protein +
              ' g protein' +
              (m.carbs !== undefined ? ' · ' + m.carbs + 'g C · ' + (m.fat ?? 0) + 'g F' : '')
            }
            on={() => {
              N(m.name)
              K(String(m.kcal))
              P(m.portion)
              G(String(m.protein))
              setCarbs(m.carbs !== undefined ? String(m.carbs) : '')
              setFat(m.fat !== undefined ? String(m.fat) : '')
              E(m.id)
            }}
          />
        ))}
      </Card>
      <Card>
        <View style={between}>
          <Label color={ink}>Weekly nutrition</Label>
          <Label>
            {insights.loggedDays} / {Math.max(1, insights.windowDays)} days
          </Label>
        </View>
        {insights.loggedDays > 0 && (
          <Note>
            7-day avg: ~{insights.avgKcal} kcal · {insights.avgProtein} g protein/day
          </Note>
        )}
        <T size={14}>{insights.suggestion}</T>
      </Card>
      <Card>
        <Title>{edit ? 'Correct this meal' : 'Log a meal'}</Title>
        {!edit && !!recent.length && (
          <>
            <Label>Repeat a recent meal</Label>
            <Choices
              items={recent.map((m) => m.name)}
              value=""
              set={(v) => {
                const m = recent.find((x) => x.name === v)!
                N(m.name)
                P(m.portion)
                K(String(m.kcal))
                G(String(m.protein))
                setCarbs(String(m.carbs ?? ''))
                setFat(String(m.fat ?? ''))
              }}
            />
          </>
        )}
        <Field title="Search foods" value={query} set={search} />
        <Choices
          items={['All', ...foodCategories]}
          value={cat}
          set={(x) => setCat(x as FoodCategory | 'All')}
        />
        <Choices
          items={[...visibleFoods, 'Other']}
          value={selectedFood && visibleFoods.includes(name) ? name : 'Other'}
          set={(x) => {
            if (x === 'Other') {
              N('')
              K('')
              G('')
              setCarbs('')
              setFat('')
            } else {
              const item = foods.find((f) => f.name === x)!
              estimate(x, String(item.servingGrams))
            }
          }}
        />
        {selectedFood && (
          <View style={{ ...row, flexWrap: 'wrap', gap: 6 }}>
            <Note>Quick portion ({selectedFood.servingLabel}):</Note>
            {[0.5, 1, 1.5, 2].map((mult) => {
              const grams = String(Math.round(selectedFood.servingGrams * mult))
              return (
                <Tap
                  key={mult}
                  on={() => estimate(selectedFood.name, grams)}
                  style={{ paddingHorizontal: 8 }}
                >
                  <Label color={portion === grams ? ink : undefined}>{mult}×</Label>
                </Tap>
              )
            })}
          </View>
        )}
        <Field
          title="Food"
          value={name}
          set={(x) => {
            N(x)
            K('')
            G('')
            setCarbs('')
            setFat('')
          }}
        />
        <Field title="Portion in grams" value={portion} set={(v) => estimate(name, v)} number />
        <Note>
          Rough estimates for common Indian home-cooked foods. Recipes vary. Adjust values before saving.
        </Note>
        <Field title="Calories (kcal)" value={kcal} set={K} number />
        <Field title="Protein (g)" value={protein} set={G} number />
        <Field title="Carbs (g) · optional" value={carbs} set={setCarbs} number />
        <Field title="Fat (g) · optional" value={fat} set={setFat} number />
        <Btn
          disabled={!name || !(+portion > 0) || !kcal || !protein}
          on={async () => {
            if (
              await save('meal', {
                name,
                portion,
                kcal: +kcal,
                protein: +protein,
                ...(carbs !== '' ? { carbs: +carbs } : {}),
                ...(fat !== '' ? { fat: +fat } : {}),
                edit,
              })
            ) {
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
      {!days.some((d) => d.sessions.length || d.practice?.length) && (
        <Btn on={() => go('Train')}>Start training</Btn>
      )}
      {days
        .slice()
        .reverse()
        .map(
          (d) =>
            (d.sessions.length > 0 || !!d.practice?.length) && (
              <Card key={d.at} style={{ gap: 5 }}>
                <Label>
                  {new Date(d.at).toLocaleDateString()} · Day {d.n}
                </Label>
                {d.practice?.map((r) => (
                  <Note key={r.at}>
                    {r.exercise} × {r.count} · Guided · {r.effort}
                  </Note>
                ))}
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
