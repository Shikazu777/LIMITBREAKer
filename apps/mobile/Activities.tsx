import { vault } from './device'
import { suggestion } from '../../packages/programme'
import { Plus, Settings } from 'lucide-react-native'
import React, { useState } from 'react'
import { View, Platform, Image } from 'react-native'
import { advice, classify } from '../../packages/coach'
import {
  foodCategories,
  foods,
  mealInsights,
  scaleFood,
  type FoodCategory,
} from '../../packages/nutrition'
import { exercises } from '../../packages/pose'
import { mealTypes, sessions, tasks, type Session } from '../../packages/rules'
import { api, type Props } from './client'
import { border, gray, surface } from './theme'
import {
  Bar,
  Btn,
  Card,
  Choices,
  Dot,
  Field,
  Head,
  Label,
  Note,
  Reveal,
  T,
  Tap,
  Title,
  between,
  center,
  line,
  row,
  usePageHeight,
  useTheme,
} from './ui'
export function Meals({ s, save, go, run }: Props) {
  const [retained, retain] = useState<Record<string, string>>()
  const page = usePageHeight(s.demo, 0)
  const goals = s.p.profile.nutritionGoals
  const [fields, setFields] = useState(
    [goals?.kcal, goals?.protein, goals?.carbs, goals?.fat].map((x) => (x ? String(x) : '')),
  )
  const [mode, show] = useState('overview'),
    [type, setType] = useState('Breakfast')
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
  const format = (n: number) => n.toLocaleString('en-IN')
  const pct = goals ? Math.round((totalKcal * 100) / goals.kcal) : 0
  if (mode === 'settings')
    return (
      <>
        <Head size={25}>Daily targets</Head>
        <Card>
          <Note>Optional personal targets for your overview. These do not affect rewards or rank.</Note>
          {['Calories (kcal)', 'Protein (g)', 'Carbs (g)', 'Fat (g)'].map((label, i) => (
            <Field
              key={label}
              title={label}
              number
              value={fields[i]}
              set={(v) => setFields(fields.map((x, j) => (i === j ? v : x)))}
            />
          ))}
          <Btn
            disabled={fields.some(
              (x, i) => !Number.isInteger(+x) || +x <= 0 || +x > [10000, 500, 1000, 500][i],
            )}
            on={async () => {
              const [kcal, protein, carbs, fat] = fields.map(Number)
              if (await save('nutritionGoals', { kcal, protein, carbs, fat })) show('overview')
            }}
          >
            Save targets
          </Btn>
          {goals && (
            <Btn
              ghost
              on={async () => {
                if (await save('nutritionGoals', { clear: true })) {
                  show('overview')
                  setFields(['', '', '', ''])
                }
              }}
            >
              Clear targets
            </Btn>
          )}
          <Btn ghost on={() => show('overview')}>
            Cancel
          </Btn>
        </Card>
      </>
    )
  if (mode === 'editor')
    return (
      <>
        <Card>
          <Tap style={between} on={() => show('overview')}>
            <Note>‹ Nutrition</Note>
          </Tap>
          <Title>{edit ? 'Correct this meal' : 'Log a meal'}</Title>
          <Choices items={mealTypes} value={type} set={setType} />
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
            Rough estimates for common Indian home-cooked foods. Recipes vary. Adjust values before
            saving.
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
                  type,
                  name,
                  portion,
                  kcal: +kcal,
                  protein: +protein,
                  ...(carbs !== '' ? { carbs: +carbs } : {}),
                  ...(fat !== '' ? { fat: +fat } : {}),
                  edit,
                })
              ) {
                show('overview')
                E('')
                estimate('Dal', '100')
              }
            }}
          >
            {edit ? 'Save correction' : 'Confirm meal'}
          </Btn>
        </Card>
        <Note>
          Personal notes and corrections earn no extra rewards. Only a recognised photo counts.
        </Note>
      </>
    )

  return (
    <>
      <View
        style={{
          minHeight: goals && s.day.meals.length >= 3 ? page : undefined,
          justifyContent: 'space-between',
          gap: 17,
        }}
      >
        <View
          style={{ ...between, borderBottomWidth: 1, borderColor: border, paddingBottom: 15, gap: 6 }}
        >
          <View style={{ flex: 1, gap: 6 }}>
            <Head size={26}>Nutrition</Head>
            <T size={11} color={gray}>
              Day {s.n} • Daily Overview
            </T>
          </View>
          <Tap
            label="Personal meal note"
            on={() => {
              E('')
              estimate('Dal', '100')
              search('')
              setCat('All')
              setType('Breakfast')
              show('editor')
            }}
            style={{
              ...row,
              gap: 5,
              paddingHorizontal: 11,
              backgroundColor: surface,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: border,
              minHeight: 36,
            }}
          >
            <Plus size={16} color={ink} />
            <T bold size={12} color={ink}>
              Personal note
            </T>
          </Tap>
          <Tap label="Daily targets" on={() => show('settings')} style={{ ...center, width: 40 }}>
            <Settings color={gray} size={20} />
          </Tap>
        </View>
        <Btn on={() => go('Capture')}>Log Meal</Btn>
        <Note>{suggestion(s.p.profile, s.day.meals.length)}</Note>
        <Card style={{ gap: 12 }}>
          <Label strong>Daily calories</Label>
          <Head size={25}>
            {format(totalKcal)}
            {goals ? ' / ' + format(goals.kcal) : ''} kcal
          </Head>
          {goals ? (
            <>
              <T size={12} color={gray}>
                {format(Math.abs(goals.kcal - totalKcal))} kcal{' '}
                {totalKcal > goals.kcal ? 'above target' : 'remaining'} • {pct}% of daily target
              </T>
              <Bar large value={pct} />
            </>
          ) : (
            <Tap on={() => show('settings')}>
              <T size={13} color={ink}>
                Set personal targets
              </T>
            </Tap>
          )}
          <View style={{ ...line, ...row, paddingTop: 14, marginTop: 5 }}>
            {['Protein', 'Carbs', 'Fats'].map((name, i) => {
              const v = [totalProtein, totalCarbs, totalFat][i],
                goal = goals && [goals.protein, goals.carbs, goals.fat][i]
              return (
                <View key={name} style={{ flex: 1, gap: 7 }}>
                  <Note>{name}</Note>
                  <T bold size={14}>
                    {v}g
                    {goal && (
                      <T size={11} color={gray}>
                        {' '}
                        / {goal}g
                      </T>
                    )}
                  </T>
                  {goal && <Bar large value={(100 * v) / goal} />}
                </View>
              )
            })}
          </View>
        </Card>
        <View style={{ gap: 5 }}>
          <Label strong>Meals</Label>
          <Note>{s.day.meals.length} recorded</Note>
        </View>
        {!!s.day.meals.length && (
          <Card style={{ padding: 0, gap: 0 }}>
            {s.day.meals.map((m, i) => (
              <Tap
                key={m.id}
                label={'Edit ' + m.name}
                style={{ ...row, ...(i ? line : {}), padding: 14, minHeight: 63 }}
                on={() => {
                  setType(m.type ?? 'Breakfast')
                  show('editor')
                  N(m.name)
                  K(String(m.kcal))
                  P(m.portion)
                  G(String(m.protein))
                  setCarbs(m.carbs !== undefined ? String(m.carbs) : '')
                  setFat(m.fat !== undefined ? String(m.fat) : '')

                  E(m.id)
                  search('')
                  setCat('All')
                }}
              >
                <View
                  style={{
                    ...center,
                    width: 19,
                    height: 19,
                    borderRadius: 10,
                    backgroundColor: '#192C37',
                  }}
                >
                  <Dot size={8} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <T bold size={14}>
                    {m.type ?? 'Meal'}
                  </T>
                  <T size={12} color={gray}>
                    {m.name} •{' '}
                    {new Date(m.at).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: s.p.profile.zone,
                    })}
                  </T>
                  {m.capture && (
                    <Note>
                      {m.verified ? 'Recognised photo' : 'Private estimate'}
                      {m.fibre !== undefined
                        ? ' · ' +
                          m.fibre +
                          ' g fibre · ' +
                          m.sugar +
                          ' g sugar · ' +
                          m.sodium +
                          ' mg sodium'
                        : ''}
                    </Note>
                  )}
                </View>
                <T bold size={14}>
                  {format(m.kcal)} kcal
                </T>
              </Tap>
            ))}
          </Card>
        )}
        {goals && (
          <View
            style={{
              ...center,
              alignSelf: 'center',
              borderRadius: 26,
              borderWidth: 1,
              borderColor: border,
              backgroundColor: surface,
              padding: 12,
            }}
          >
            <T size={12} color={gray}>
              Goal: {format(goals.kcal)} kcal •{' '}
              <T bold size={12}>
                {format(totalKcal)} kcal logged ({pct}%)
              </T>
            </T>
          </View>
        )}
      </View>
      {Platform.OS !== 'web' && (
        <Card>
          <Btn
            ghost
            on={() => run(async () => retain(retained ? undefined : ((await vault('mealPhoto')) ?? {})))}
          >
            {retained ? 'Hide saved photos' : 'Private meal photos'}
          </Btn>
          {retained && Object.keys(retained).length === 0 && <Note>No saved photos</Note>}
          {Object.entries(retained ?? {}).map(([id, data]) => (
            <View key={id}>
              <Image source={{ uri: 'data:image/jpeg;base64,' + data }} style={{ height: 144 }} />
              <Btn
                ghost
                on={() =>
                  run(async () => {
                    const next = { ...retained }
                    delete next[id]
                    await vault('mealPhoto', next)
                    retain(next)
                  })
                }
              >
                Delete photo
              </Btn>
            </View>
          ))}
        </Card>
      )}
      <Tap label="Back" on={() => go('Quests')} style={center}>
        <Note>All quests</Note>
      </Tap>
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
        <T size={14}>
          {s.p.profile.assessment
            ? suggestion(s.p.profile, s.day.meals.length, insights.avgProtein)
            : insights.suggestion}
        </T>
      </Card>
    </>
  )
}
export function Quest({ s, save, route }: Props & { route: string }) {
  const [review, R] = useState('Good')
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
      {i === 7 && <Choices items={['Good', 'Tired', 'Unwell', 'Pain']} value={review} set={R} />}
      {(review === 'Pain' || review === 'Unwell') && (
        <Note>Stop exercise. Consider getting medical advice. Tomorrow will be a recovery day.</Note>
      )}
      {(water || i === 7) && (
        <Btn
          disabled={s.day.done.includes(i)}
          on={() => (water ? save('water') : save('quest', { index: 7, review }, 'Home'))}
        >
          {water ? 'Log 250 ml' : 'Submit review'}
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
