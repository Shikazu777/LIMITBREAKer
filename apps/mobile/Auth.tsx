import React, { useState } from 'react'
import { View, Switch } from 'react-native'
import { Brand, Head, useTheme, T, Title, Note, Btn, Field, Choices, Card, between } from './ui'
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
export function Onboard({
  save,
  expired,
}: {
  save: (a: string, b: any) => Promise<boolean>
  expired: boolean
}) {
  const { ink, accent } = useTheme()
  const [b, B] = useState({
    name: '',
    age: '',
    experience: 'New',
    limited: false,
    goal: 'Build consistency',
    diet: 'Flexible',
    mode: 'Balanced',
    path: 'Shadow',
    wake: '8',
    sleep: '22',
    quietStart: '10',
    quietEnd: '16',
    consent: false,
  })
  const [step, S] = useState(0)
  const set = (key: string) => (v: any) => B({ ...b, [key]: v })
  const field = (key: keyof typeof b, title: string, number = false) => (
    <Field title={title} value={String(b[key])} set={set(key)} number={number} />
  )
  return (
    <>
      <T color={ink} size={14}>
        AWAKENING / 0{step + 1} OF 03
      </T>
      {expired && (
        <Note>Your previous trial profile expired. Complete a new assessment to begin again.</Note>
      )}
      {step === 0 ? (
        <>
          <Title>Meet your hunter</Title>
          {field('name', 'Username · 3–20 letters, digits or _')}
          {field('age', 'Age · 18 or older', true)}
          <Note>Training experience</Note>
          <Choices items={['New', 'Regular']} value={b.experience} set={set('experience')} />
          <View style={between}>
            <View style={{ flex: 1 }}>
              <T>Recovery only</T>
              <Note>Choose for pain, illness or physical limitations.</Note>
            </View>
            <Switch trackColor={{ true: accent }} value={b.limited} onValueChange={set('limited')} />
          </View>
          {field('goal', 'Personal goal')}
          {field('diet', 'Food preferences')}
        </>
      ) : step === 1 ? (
        <>
          <Title>Choose your path</Title>
          <Choices items={pathways} value={b.path} set={set('path')} />
          <Card>
            <Title>{b.path}</Title>
            <T>
              {
                [
                  'Balanced bodyweight training',
                  'Upper-body focus',
                  'Core endurance',
                  'Agility and mobility',
                  'Whole-body conditioning',
                ][pathways.indexOf(b.path)]
              }
            </T>
          </Card>
          <Title>Reminder frequency</Title>
          <Choices items={modes} value={b.mode} set={set('mode')} />
          <Note>
            Every {[4, 3, 2, 1][modes.indexOf(b.mode)]} hour(s) in your active window. Enable
            notifications with the bell after setup.
          </Note>
        </>
      ) : (
        <>
          <Title>Plan your day</Title>
          <Note>Local hours in 24-hour time. Set both quiet hours to 0 for no break.</Note>
          {field('wake', 'Start hour', true)}
          {field('sleep', 'End hour', true)}
          {field('quietStart', 'Quiet from', true)}
          {field('quietEnd', 'Quiet until', true)}
          <Note>
            7 observation days, then 14 personalised trial days. Training locks on day 22. Export before
            your trial profile is deleted on day 29 unless you activate the simulated plan.
          </Note>
          <Note>
            Your profile, exercise summaries and logs are saved on the local development server. No raw
            videos are saved. Public ranking and research are optional. Unlinked simulation records
            remain after deletion.
          </Note>
          <View style={between}>
            <View style={{ flex: 1 }}>
              <T>I agree to this data use and confirm I’m 18+.</T>
            </View>
            <Switch trackColor={{ true: accent }} value={b.consent} onValueChange={set('consent')} />
          </View>
        </>
      )}
      <Btn
        disabled={step === 0 ? !(b.name.length >= 3 && +b.age >= 18) : step === 2 && !b.consent}
        on={() =>
          step < 2
            ? S(step + 1)
            : save('onboard', {
                ...b,
                age: +b.age,
                wake: +b.wake,
                sleep: +b.sleep,
                quietStart: +b.quietStart,
                quietEnd: +b.quietEnd,
                zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              })
        }
      >
        {step === 2 ? 'Start observation' : 'Continue'}
      </Btn>
      {step > 0 && (
        <Btn ghost on={() => S(step - 1)}>
          Back
        </Btn>
      )}
    </>
  )
}
