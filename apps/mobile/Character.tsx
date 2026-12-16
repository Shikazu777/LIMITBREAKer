import React, { useState } from 'react'
import { View } from 'react-native'
import { MessageSquareText, ChevronDown, ChevronUp } from 'lucide-react-native'
import { cast, frequencies, intensities } from '../../packages/characters'
import {
  T,
  Head,
  Label,
  Title,
  Tap,
  Note,
  Card,
  Portrait,
  Btn,
  Choices,
  Bar,
  Reveal,
  row,
  between,
  line,
  border,
  gray,
  useTheme,
} from './ui'
import type { Props, State } from './client'
export function MessageBox({ s }: { s: State }) {
  const { ink, edge } = useTheme(),
    pref = s.companion,
    m = pref?.recent[0]
  if (!m || pref.frequency === 'Off') return null
  return (
    <Card style={{ borderColor: edge }}>
      <View style={row}>
        <MessageSquareText size={16} color={ink} />
        <Label color={ink}>
          {cast[pref.character].name} · {m.source}
        </Label>
      </View>
      <T>{m.text}</T>
      <Note>{new Date(m.at).toLocaleString()}</Note>
    </Card>
  )
}
export function Character({ s, save, go }: Props) {
  const { ink, accent } = useTheme()
  const pref = s.companion
  const [id, I] = useState(pref.character),
    [tone, S] = useState(pref.intensity),
    [frequency, F] = useState(pref.frequency),
    [story, O] = useState(false)
  const hero = cast[id],
    dirty = id !== pref.character || tone !== pref.intensity || frequency !== pref.frequency
  return (
    <>
      <View style={between}>
        <Label color={ink}>Limitbreak originals</Label>
        <Label>0{id + 1} / 04</Label>
      </View>
      <View style={{ ...row, gap: 10 }}>
        {cast.map((c, i) => (
          <Tap
            key={c.name}
            on={() => I(i)}
            label={c.name}
            selected={id === i}
            style={{
              flex: 1,
              alignItems: 'center',
              gap: 4,
              borderWidth: 1,
              borderColor: id === i ? accent : border,
              borderRadius: 10,
              paddingVertical: 7,
            }}
          >
            <Portrait index={i} size={48} />
            <Head size={14} color={id === i ? ink : gray}>
              {c.name.split(' ')[0]}
            </Head>
          </Tap>
        ))}
      </View>
      <Card>
        <View style={row}>
          <Portrait index={id} size={102} />
          <View style={{ flex: 1, gap: 4 }}>
            <Label color={ink}>
              {hero.path} · {id === pref.character ? 'Selected' : 'Preview'}
            </Label>
            <Head size={23}>{hero.name}</Head>
            <T size={14}>{hero.role}</T>
            <Note>{hero.trait}</Note>
          </View>
        </View>
        <T>“{hero.creed}”</T>
        <Tap on={() => O(!story)} expanded={story} style={{ ...line, ...between, paddingTop: 6 }}>
          <Head size={16}>Story & character notes</Head>
          {story ? <ChevronUp color={gray} size={16} /> : <ChevronDown color={gray} size={16} />}
        </Tap>
        {story && (
          <Reveal>
            <Note>Original fiction · LIMITBREAK</Note>
            <T>{hero.bio}</T>
            <T>{hero.training}</T>
            <Note>Style · {hero.style}</Note>
            <Note>Build · {hero.build}</Note>
            <Note>No official height or weight. Fictional proportions are not physical goals.</Note>
          </Reveal>
        )}
      </Card>
      {id === pref.character && <MessageBox s={s} />}
      <Card>
        <Label color={ink}>Real-world interpretation</Label>
        <Title>{hero.priorities}</Title>
        <T>{hero.adaptation}</T>
        {hero.focus.map((i) => {
          const a = s.stats.skills[i]
          return (
            <View key={i} style={{ gap: 4 }}>
              <View style={between}>
                <T>{a.name}</T>
                <Label>
                  LV {a.level} · {a.xp % 10}/10 XP
                </Label>
              </View>
              <Bar value={(a.xp % 10) * 10} />
            </View>
          )
        })}
        <Note>
          Your {s.p.profile.path} plan and all recorded progress stay intact when you switch companions.
        </Note>
      </Card>
      <Card>
        <Title>Companion settings</Title>
        <Note>Frequency</Note>
        <Choices items={frequencies} value={frequency} set={F} />
        <Note>
          Milestones covers achievements and rest. Regular includes routine workouts and missed days.
        </Note>
        <Note>Motivational intensity</Note>
        <Choices items={intensities} value={tone} set={S} />
        <Note>
          Original dialogue. Up to five messages stay private. Switching characters or turning messages
          off clears them. Optional local AI chooses a check-in topic from your training data.
        </Note>
        <Btn
          disabled={!dirty}
          on={() => save('companion', { character: id, intensity: tone, frequency }, 'Character Path')}
        >
          {dirty ? 'Save character path' : 'Settings saved'}
        </Btn>
        {pref.frequency !== 'Off' && !dirty && (
          <Btn ghost on={() => save('checkin', {}, 'Character Path')}>
            Check in with {hero.name.split(' ')[0]}
          </Btn>
        )}
      </Card>
      {id === pref.character && pref.recent.length > 1 && (
        <Card>
          <Title>Earlier messages</Title>
          {pref.recent.slice(1).map((m, i) => (
            <View key={i} style={{ ...line, paddingTop: 8, gap: 4 }}>
              <Note>{new Date(m.at).toLocaleDateString()}</Note>
              <T size={14}>{m.text}</T>
            </View>
          ))}
        </Card>
      )}
      <Btn ghost on={() => go('Progress')}>
        View progression
      </Btn>
    </>
  )
}
