import React, { useState } from 'react'
import { Image, View } from 'react-native'
import { AnatomyFigure } from './Anatomy'
import { muscles, levels, compatible } from '../../packages/rivalry'
import { methods } from '../../packages/programme'
import { library } from '../../packages/library'
import { capture } from './Photos'
import { Btn, Card, Choices, Field, Label, Note, Sections, T, Title, Head } from './ui'
import type { Props } from './client'
export function Activate({ s, save, go, id }: Pick<Props, 's' | 'save' | 'go'> & { id: string }) {
  const [warn, W] = useState(false)
  const ids = s.p.activeRivals ?? [],
    reason = compatible(s.p, s.n, id)
  const wins = s.p.days
    .flatMap((d) => d.opportunities ?? [])
    .filter((x) => x.rival === id && x.status === 'Earned').length
  if (ids.includes(id))
    return (
      <Card>
        <Note>{wins} verified rival quests · Active</Note>
        <Btn ghost on={() => save('deactivate', { id }, 'Rivals')}>
          Deactivate rival
        </Btn>
      </Card>
    )
  if (reason) return <Note>{reason}</Note>
  return warn ? (
    <Card>
      <Label>Training load warning</Label>
      <T>
        This rival configuration increases your current training volume. Additional training may affect
        recovery and performance.
      </T>
      <Note>Active rivals alternate. Safety limits always apply.</Note>
      <Btn ghost on={() => W(false)}>
        Roll Back
      </Btn>
      <Btn on={() => save('activate', { id, confirm: true }, 'Rivals')}>Push Limits</Btn>
    </Card>
  ) : (
    <Btn on={() => (ids.length ? W(true) : save('activate', { id }, 'Rivals'))}>Activate rival</Btn>
  )
}
function Anatomy({ selected, choose }: { selected: string[]; choose?: (x: string) => void }) {
  const [side, S] = useState('Front'),
    back = side === 'Back'
  return (
    <>
      <Sections value={side} set={S} items={['Front', 'Back']} />
      <AnatomyFigure full back={back} selected={selected} choose={choose} />
      {choose && (
        <Note>
          Tap a muscle to toggle it. Use the labels for smaller regions. The outer shoulder selects the
          lateral deltoid.
        </Note>
      )}
      {choose && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {muscles.map((x) => (
            <Choices key={x} items={[x]} value={selected.includes(x) ? x : ''} set={choose} />
          ))}
        </View>
      )}
      <T>{selected.join(' · ') || 'Select muscles'}</T>
    </>
  )
}
export function Custom(props: Props & { id?: string }) {
  const { s, save, run, id } = props
  const [data, D] = useState({
    name: '',
    bio: '',
    archetype: '',
    philosophy: '',
    personality: '',
    method: methods[0],
    preferred: 'Squat',
    difficulty: levels[0],
    primary: [] as string[],
    secondary: [] as string[],
    portrait: undefined as string | undefined,
  })
  const [mode, M] = useState('Primary'),
    [query, Q] = useState(''),
    [inspect, I] = useState(false)
  const c = s.p.custom?.find((x) => x.id === id)
  const key = mode === 'Primary' ? 'primary' : 'secondary',
    other = key === 'primary' ? 'secondary' : 'primary'
  function choose(name: string) {
    const list = data[key]
    D({
      ...data,
      [other]: data[other].filter((y) => y !== name),
      [key]: list.includes(name) ? list.filter((x) => x !== name) : [...list, name],
    })
  }
  if (c)
    return (
      <>
        <Head>{c.name}</Head>
        {c.portrait && (
          <Image
            style={{ height: 180 }}
            resizeMode="contain"
            source={{ uri: 'data:image/jpeg;base64,' + c.portrait }}
          />
        )}
        <Card>
          <Title>
            {c.archetype} · {c.difficulty}
          </Title>
          <T>{c.bio}</T>
          <Note>
            {c.philosophy} · {c.personality}
          </Note>
          <T>{c.primary.join(' · ')}</T>
        </Card>
        {inspect ? (
          <Card>
            <Anatomy selected={[...c.primary, ...c.secondary]} />
            <Note>Secondary · {c.secondary.join(', ') || 'None'}</Note>
            <T>
              {c.method} · {c.preferred}
            </T>
            <Note>
              Tracked adaptation · {c.exercise} × {s.plan.targets[c.exercise]} on eligible days. Replaces
              a scheduled set.
            </Note>
          </Card>
        ) : (
          <Btn ghost on={() => I(true)}>
            Inspect
          </Btn>
        )}
        <Activate {...props} id={c.id} />
      </>
    )
  return (
    <>
      <Title>Create Rival</Title>
      {(['name', 'bio', 'archetype', 'philosophy', 'personality'] as const).map((k, i) => (
        <Field
          key={k}
          title={
            ['Rival name', 'Description', 'Physique archetype', 'Training philosophy', 'Personality'][i]
          }
          value={data[k]}
          set={(v) => D({ ...data, [k]: v })}
        />
      ))}
      <Note>
        Only use artwork you have rights to. Portraits are stored with your private development profile.
      </Note>
      <Btn
        ghost
        disabled={s.demo}
        on={() =>
          run(async () => {
            const portrait = await capture(true)
            if (portrait) D({ ...data, portrait })
          })
        }
      >
        {data.portrait ? 'Change portrait' : 'Optional portrait'}
      </Btn>
      <Label>Method</Label>
      <Choices items={methods} value={data.method} set={(method) => D({ ...data, method })} />
      <Label>Difficulty</Label>
      <Choices items={levels} value={data.difficulty} set={(difficulty) => D({ ...data, difficulty })} />
      <Field title={'Preferred exercise · ' + data.preferred} value={query} set={Q} />
      <Choices
        items={library
          .filter((x) => x.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 5)
          .map((x) => x.name)}
        value={data.preferred}
        set={(preferred) => D({ ...data, preferred })}
      />
      <Sections value={mode} set={M} items={['Primary', 'Secondary']} />
      <Anatomy selected={data[key]} choose={choose} />
      <Btn on={() => save('createRival', data, 'Rivals')}>Create Rival</Btn>
    </>
  )
}
