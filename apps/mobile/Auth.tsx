import React, { useState } from 'react'
import { View, Switch } from 'react-native'
import { Brand, Head, T, Title, Note, Btn, Field, Choices, Card, between } from './ui'
import { pathways, modes } from '../../packages/rules'
import { api } from './client'
import { token } from './device'
export function Welcome({
  run,
  refresh,
}: {
  run: (fn: () => Promise<void>) => void
  refresh: () => Promise<void>
}) {
  const [mode, setMode] = useState('register'),
    [localMailbox, setLocal] = useState(false),
    [email, E] = useState(''),
    [password, P] = useState(''),
    [code, C] = useState('')
  const titles: Record<string, string> = {
    register: 'Create account',
    login: 'Sign in',
    recover: 'Get reset code',
    reset: 'Set new password',
    verify: 'Verify email',
  }
  return (
    <>
      <View style={{ paddingVertical: 18, gap: 18 }}>
        <Brand />
        <Head size={30}>Your training, recorded.</Head>
        <Note>Track each set, earn XP and meet your weekly rival.</Note>
      </View>
      <Card>
        <Title>{titles[mode]}</Title>
        <Field title="Email" value={email} set={E} />
        {!['recover', 'verify'].includes(mode) && (
          <Field
            title={mode === 'reset' ? 'New password' : 'Password'}
            placeholder="At least 10 characters"
            value={password}
            set={P}
            secret
          />
        )}
        {['verify', 'reset'].includes(mode) && (
          <>
            <Note>
              {localMailbox
                ? 'Development inbox · Find the one-time code in .dev/mail on the API computer.'
                : 'Check your email for the one-time code.'}{' '}
              Expires in 15 minutes.
            </Note>
            <Field title="Code" value={code} set={C} />
          </>
        )}
        <Btn
          on={() =>
            run(async () => {
              const result = await api(mode, { email, password, code })
              if (result.sent) {
                setLocal(result.localMailbox)
                C('')
                P('')
                setMode(mode === 'recover' ? 'reset' : 'verify')
              } else {
                await token(result.token)
                await refresh()
              }
            })
          }
        >
          {titles[mode]}
        </Btn>
        <Btn ghost on={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Create account' : 'Sign in'}
        </Btn>
        {mode === 'login' && (
          <Btn ghost on={() => setMode('recover')}>
            Forgot password?
          </Btn>
        )}
      </Card>
      <Note>
        Adults 18+ · Local development build. Use sample information. All financial activity is
        simulated.
      </Note>
    </>
  )
}
import {
  activity,
  experience,
  weekdays,
  equipment,
  objectives,
  diets,
  initialAssessment,
  method,
  nutrition,
} from '../../packages/programme'
import type { Props } from './client'
import { Bar, Label } from './ui'
export function Edit({ s, save }: Props) {
  return <Onboard existing={s.p.profile} save={save} />
}
export function Onboard({
  save,
  expired,
  existing: p,
}: {
  save: Props['save']
  expired?: boolean
  existing?: import('../../packages/rules').Profile
}) {
  const [step, S] = useState(0)
  const [a, A] = useState(p?.assessment ?? initialAssessment)
  const [b, B] = useState({
    name: p?.name ?? '',
    age: p ? String(p.age) : '',
    mode: p?.mode ?? 'Balanced',
    path: p?.path ?? 'Shadow',
    limited: p?.limited ?? false,
    goal: p && objectives.includes(p.goal) ? p.goal : objectives[0],
    diet: p && diets.includes(p.diet) ? p.diet : diets[0],
    wake: String(p?.wake ?? 7),
    sleep: String(p?.sleep ?? 23),
    quietStart: String(p?.quietStart ?? 9),
    quietEnd: String(p?.quietEnd ?? 17),
    consent: !!p,
  })
  const imperial = a.units === 'Imperial'
  const transform = (key: string, imp: boolean) => (imp ? (key === 'height' ? 1 / 2.54 : 2.20462262) : 1)
  const [values, V] = useState<Record<string, string>>(
    Object.fromEntries(
      Object.entries(a).map(([k, v]) => [
        k,
        String(
          ['height', 'weight', 'target'].includes(k)
            ? Math.round(+v * transform(k, imperial) * 10) / 10
            : v,
        ),
      ]),
    ),
  )
  const field = (k: keyof typeof a, title: string) => (
    <Field title={title} value={values[k]} set={(v) => V({ ...values, [k]: v })} />
  )
  const pick = (key: keyof typeof a, title: string, items: string[]) => (
    <View style={{ gap: 6 }}>
      <Note>{title}</Note>
      <Choices items={items} value={String(a[key])} set={(v) => A({ ...a, [key]: v })} />
    </View>
  )
  const multi = (key: 'gear' | 'recovery', items: string[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {items.map((v) => (
        <Choices
          key={v}
          items={[v]}
          value={a[key].includes(v) ? v : ''}
          set={() =>
            A({
              ...a,
              [key]:
                v === 'None'
                  ? [v]
                  : a[key].includes(v)
                    ? a[key].filter((x) => x !== v)
                    : [...a[key].filter((x) => x !== 'None'), v],
            })
          }
        />
      ))}
    </View>
  )
  const input = (k: keyof typeof b, title: string) => (
    <Field title={title} value={String(b[k])} set={(v) => B({ ...b, [k]: v })} />
  )
  const data = {
    ...a,
    limitations: values.limitations.trim(),
    injuries: values.injuries.trim(),
    height: +values.height / transform('height', imperial),
    weight: +values.weight / transform('weight', imperial),
    target: +values.target / transform('target', imperial),
    preferred: +values.preferred,
    minutes: +values.minutes,
    meals: +values.meals,
    budget: +values.budget,
    mealTimes: values.mealTimes,
    restrictions: values.restrictions,
    allergies: values.allergies,
  }
  const steps = [
    'About you',
    'Your goal',
    'Your equipment',
    'Your schedule',
    'Food preferences',
    'Your starting plan',
  ]
  const estimated = nutrition(data, +b.age, b.goal)
  const valid = [
    b.name.trim().length >= 3 &&
      +b.age >= 18 &&
      +b.age <= 120 &&
      data.height >= 100 &&
      data.height <= 250 &&
      data.weight >= 30 &&
      data.weight <= 350 &&
      data.target >= 30 &&
      data.target <= 350,
    true,
    a.gear.length > 0,
    +b.wake >= 0 &&
      +b.sleep <= 24 &&
      +b.wake <= data.preferred &&
      data.preferred < +b.sleep &&
      +b.quietStart <= +b.quietEnd &&
      (data.preferred < +b.quietStart || data.preferred >= +b.quietEnd) &&
      a.recovery.length > 0 &&
      data.minutes >= 5 &&
      data.minutes <= 120,
    data.meals >= 1 && data.meals <= 8 && data.budget >= 0 && data.mealTimes.trim().length > 0,
    b.consent,
  ][step]
  return (
    <>
      <Label>
        Assessment · {step + 1} / {steps.length}
      </Label>
      <Bar value={((step + 1) * 100) / steps.length} />
      <Head size={26}>{steps[step]}</Head>
      {expired && <Note>Your trial expired. Start a new assessment.</Note>}
      {step === 0 && (
        <>
          {!p && input('name', 'Username · 3–20 letters, digits or _')}
          {input('age', 'Age · 18 or older')}
          <Choices
            items={['Metric', 'Imperial']}
            value={a.units}
            set={(units) => {
              if (units === a.units) return
              const next = { ...values }
              for (const k of ['height', 'weight', 'target'])
                next[k] = String(
                  Math.round((+values[k] / transform(k, imperial)) * transform(k, !imperial) * 10) / 10,
                )
              V(next)
              A({ ...a, units })
            }}
          />
          {field('height', imperial ? 'Height (in)' : 'Height (cm)')}
          {field('weight', imperial ? 'Current weight (lb)' : 'Current weight (kg)')}
          {field('target', imperial ? 'Target weight (lb)' : 'Target weight (kg)')}
          {field('limitations', 'Current limitations · leave blank if none')}
          {field('injuries', 'Previous injuries · optional')}
          <View style={between}>
            <T>Recovery only</T>
            <Switch value={b.limited} onValueChange={(limited) => B({ ...b, limited })} />
          </View>
          <Note>Current limitations pause workouts. Seek guidance before resuming after injury.</Note>
        </>
      )}
      {step === 1 && (
        <>
          <Choices items={objectives} value={b.goal} set={(goal) => B({ ...b, goal })} />
          {pick('activity', 'Daily activity', activity)}
          {pick('experience', 'Gym experience', experience)}
        </>
      )}
      {step === 2 && (
        <>
          <Note>Select everything available</Note>
          {multi('gear', equipment)}
          <Label>Pathway</Label>
          <Choices items={pathways} value={b.path} set={(path) => B({ ...b, path })} />
          <Label>Quest frequency</Label>
          <Choices items={modes} value={b.mode} set={(mode) => B({ ...b, mode })} />
          <Note>Up to two short windows a day. Recovery and fatigue take priority.</Note>
        </>
      )}
      {step === 3 && (
        <>
          <Note>
            Local time · whole hours, 0–24. Match work hours for no quiet period. Choose a workout hour
            outside work and sleep.
          </Note>
          {input('wake', 'Wake')}
          {input('sleep', 'Sleep')}
          {input('quietStart', 'Work or college starts')}
          {input('quietEnd', 'Work or college ends')}
          {field('preferred', 'Preferred workout hour')}
          {field('minutes', 'Available minutes · 5–120')}
          <Label>Recovery days</Label>
          {multi('recovery', weekdays)}
        </>
      )}
      {step === 4 && (
        <>
          <Choices items={diets} value={b.diet} set={(diet) => B({ ...b, diet })} />
          {field('allergies', 'Allergies')}
          {field('restrictions', 'Other restrictions')}
          {field('mealTimes', 'Usual meal times')}
          {field('meals', 'Meals per day')}
          {field('budget', 'Food budget · ₹ per day')}
          {pick('cooking', 'Can you cook?', ['Often', 'Sometimes', 'Never'])}
        </>
      )}
      {step === 5 && (
        <>
          <Card>
            <Title>{method(data, b.goal, b.limited || !!data.limitations)}</Title>
            <T>
              {b.goal} · {data.minutes} min
            </T>
            <Note>
              Rest on {a.recovery.join(', ')}. Exercise targets adapt to verified sets and recovery.
            </Note>
          </Card>
          <Card>
            <Title>{estimated.kcal} kcal · estimate</Title>
            <Note>
              Protein {estimated.protein} g · Carbs {estimated.carbs} g · Fat {estimated.fat} g
            </Note>
            <Note>
              Rough adult starting point only. Saving recalculates nutrition goals. Adjust them under
              Nutrition.
            </Note>
          </Card>
          <Note>
            Optional progress photos follow setup. Skip them anytime. No body composition analysis.
          </Note>
          {!p && (
            <>
              <Note>
                Local development only. Use sample data. Your private assessment and summaries are stored
                on the development server. No raw workout video is saved. Optional public ranking is off.
                Simulated ledger records remain after deletion. The trial locks on day 22 and expires on
                day 29 unless upgraded.
              </Note>
              <View style={between}>
                <T style={{ flex: 1 }}>I agree to this data use and confirm I’m 18+.</T>
                <Switch value={b.consent} onValueChange={(consent) => B({ ...b, consent })} />
              </View>
            </>
          )}
        </>
      )}
      {!valid && step !== 5 && <Note>Check the values and selections before continuing.</Note>}
      <Btn
        disabled={!valid}
        on={() =>
          step < 5
            ? S(step + 1)
            : save(
                p ? 'assessment' : 'onboard',
                {
                  ...b,
                  assessment: data,
                  age: +b.age,
                  experience: 'New',
                  wake: +b.wake,
                  sleep: +b.sleep,
                  quietStart: +b.quietStart,
                  quietEnd: +b.quietEnd,
                  zone: p?.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
                },
                p ? 'Profile' : 'Photos',
              )
        }
      >
        {step < 5 ? 'Continue' : p ? 'Update programme' : 'Start observation'}
      </Btn>
      {step > 0 && (
        <Btn ghost on={() => S(step - 1)}>
          Back
        </Btn>
      )}
    </>
  )
}
