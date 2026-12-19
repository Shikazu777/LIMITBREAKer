import { Status } from './Hud'
import { Bar } from './ui'
import React, { useState } from 'react'
import { View, Linking } from 'react-native'
import {
  ChevronRight,
  Check,
  SlidersHorizontal,
  ExternalLink,
  MessageSquareText,
} from 'lucide-react-native'
import {
  rivals,
  focusFor,
  comparison,
  frequencies,
  intensities,
  type Focus,
} from '../../packages/characters'
import { guide } from './guide'
import { MuscleMap } from './MuscleMap'
import {
  T,
  Head,
  Label,
  Title,
  Window,
  Tap,
  Note,
  Card,
  Btn,
  Choices,
  Metric,
  Sections,
  Item,
  row,
  between,
  line,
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
        <Label color={ink}>System · {m.source}</Label>
      </View>
      <T>{m.text}</T>
      <Note>{new Date(m.at).toLocaleString()}</Note>
    </Card>
  )
}

function Benchmark({ s, focus }: { s: State; focus: Focus }) {
  const { ink } = useTheme()
  const { previous, latest } = comparison([...s.p.trialDays, ...s.p.days], focus.exercise)
  const unit = focus.exercise === 'Plank' ? 's' : ' reps'
  return (
    <>
      <View style={row}>
        <Metric name="Previous" value={previous ? previous.count + unit : '—'} />
        <Metric name="Latest" color={ink} value={latest ? latest.count + unit : '—'} />
        <Metric
          name="Change"
          value={
            previous && latest
              ? (latest.count > previous.count ? '+' : '') + (latest.count - previous.count) + unit
              : '—'
          }
        />
      </View>
      <Note>
        {!latest
          ? 'Your first verified ' + focus.exercise.toLowerCase() + ' set will establish a baseline.'
          : !previous
            ? 'Baseline saved. Your next verified practice day unlocks a comparison.'
            : 'Best verified set on each of your last two practice days.'}
      </Note>
    </>
  )
}

function adaptation(s: State, focus: Focus) {
  const { latest } = comparison([...s.p.trialDays, ...s.p.days], focus.exercise)
  return latest ? Math.min(100, (100 * latest.count) / latest.target) : 0
}
export function Rivals({ s, go, save }: Props) {
  const focus = focusFor(s.companion.rival)
  const { ink, edge } = useTheme()
  return (
    <>
      <Status s={s} go={go} compact />
      <Label size={13} color={ink}>
        • [ Rivals // Character pathway ]
      </Label>
      {focus ? (
        <>
          <Window title={'Selected rival: ' + guide[focus.id].name}>
            <View style={row}>
              <Metric name="Height" value={guide[focus.id].height ?? '—'} />
              <Metric name="Weight" value={guide[focus.id].weight ?? '—'} />
              <Metric name="Practice" value={focus.exercise} />
            </View>
            <Label>
              [ {focus.name} • {focus.voice} ]
            </Label>
          </Window>
          <MuscleMap key={focus.id} areas={guide[focus.id].areas} />
          <Window title="Companion">
            {s.companion.frequency === 'Off' ? (
              <Note>Messages off • {focus.opening}</Note>
            ) : (
              <MessageBox s={s} />
            )}
            <Label>Personality intensity</Label>
            <Sections
              items={intensities}
              value={s.companion.intensity}
              set={(intensity) => save('companion', { intensity, frequency: s.companion.frequency })}
            />
            <Item name="System coaching" right={s.companion.frequency} on={() => go('Coaching')} />
          </Window>
          <Card style={{ borderColor: edge }}>
            <Label color={ink}>
              Adaptation • {Math.floor(adaptation(s, focus))}% of last verified target
            </Label>
            <Bar value={adaptation(s, focus)} />
            <Benchmark s={s} focus={focus} />
            <Note>
              {s.plan.rest || s.day.recovery ? 'Recovery day. Your baseline will wait.' : focus.cue}
            </Note>
            <View style={{ ...between, ...line }}>
              <Tap on={() => go('Guide/' + focus.id)}>
                <T color={ink} bold size={14}>
                  View focus
                </T>
              </Tap>
              <Tap on={() => save('rival', { rival: null })}>
                <T size={14} color={gray}>
                  Remove rival
                </T>
              </Tap>
            </View>
          </Card>
        </>
      ) : (
        <View style={{ gap: 5 }}>
          <Head size={24}>Choose your focus</Head>
          <Note>Pick a training reference. Your rival is your last verified performance.</Note>
        </View>
      )}
      <Label>Inspiration guide · {rivals.length} profiles</Label>
      <Card style={{ paddingVertical: 0, gap: 0 }}>
        {rivals.map((ref, i) => {
          const item = guide[ref.id],
            active = ref === focus
          return (
            <Tap
              key={ref.id}
              label={item.name}
              selected={active}
              on={() => go('Guide/' + ref.id)}
              style={{ ...row, ...(i ? line : {}), gap: 13, minHeight: 65, paddingVertical: 9 }}
            >
              <Label size={13} color={active ? ink : gray}>
                0{i + 1}
              </Label>
              <View style={{ flex: 1, gap: 3 }}>
                <T bold size={16} color={active ? ink : undefined}>
                  {item.name}
                </T>
                <Note>{ref.name}</Note>
              </View>
              {active ? <Check color={ink} size={19} /> : <ChevronRight color={gray} size={16} />}
            </Tap>
          )
        })}
      </Card>
      {!focus && (
        <Item
          name="System coaching"
          on={() => go('Coaching')}
          right={s.companion.frequency}
          icon={<SlidersHorizontal size={17} color={ink} />}
        />
      )}
    </>
  )
}
export function Reference({ s, route, go, save, run }: Props & { route: string }) {
  const focus = focusFor(route.split('/')[1])!
  const ref = guide[focus.id],
    active = s.companion.rival === focus.id
  const [section, setSection] = useState('X-ray')
  const { ink } = useTheme()
  return (
    <>
      <View style={{ gap: 4 }}>
        <Label color={ink}>{ref.series}</Label>
        <Head size={26}>{ref.name}</Head>
      </View>
      <View style={row}>
        {[ref.height, ref.weight].map((value, i) => (
          <View key={i} style={{ flex: 1, gap: 2 }}>
            <Label>{i ? 'Weight' : 'Height'}</Label>
            <T size={15} color={value ? ink : gray} bold={!!value}>
              {value ?? 'Unverified'}
            </T>
          </View>
        ))}
        {ref.edition && (
          <View style={{ flex: 1 }}>
            <Note>{ref.edition}</Note>
          </View>
        )}
      </View>
      <Sections items={['X-ray', 'Backstory', 'Rival']} value={section} set={setSection} />
      {section === 'X-ray' ? (
        <>
          <MuscleMap areas={ref.areas} />
          <Note>
            Illustrative training priorities. Fictional anatomy and muscle mass cannot be measured.
          </Note>
        </>
      ) : section === 'Backstory' ? (
        <Card>
          <Title>Background</Title>
          <T>{ref.bio}</T>
          <Label color={ink}>Philosophy · interpretation</Label>
          <T>{ref.philosophy}</T>
          <Label color={ink}>Real-world adaptation</Label>
          <T>{focus.cue}</T>
          <Note>
            {ref.height || ref.weight
              ? 'Listed measurements come from a secondary reference.'
              : 'No measurements confirmed in the linked source.'}{' '}
            Fictional proportions are never training targets.
          </Note>
          <Tap
            on={() =>
              run(async () => {
                await Linking.openURL(ref.source)
              })
            }
            style={row}
          >
            <T color={ink}>View reference</T>
            <ExternalLink size={15} color={ink} />
          </Tap>
        </Card>
      ) : (
        <Card>
          <Label color={ink}>Past self · {focus.exercise}</Label>
          <Head>{focus.name}</Head>
          <T>{focus.cue}</T>
          <Benchmark s={s} focus={focus} />
          <Note>
            Your existing schedule and targets stay the same. There is no reward for exceeding a previous
            count.
          </Note>
        </Card>
      )}
      {section === 'Rival' && (
        <>
          <Window title="Companion">
            <Note>
              {focus.voice} · {s.companion.intensity}
            </Note>
            {active && <MessageBox s={s} />}
            <Item name="System coaching" right={s.companion.frequency} on={() => go('Coaching')} />
          </Window>
        </>
      )}
      <Btn on={() => (active ? go('Rivals') : save('rival', { rival: focus.id }, 'Rivals'))}>
        {active ? 'View active rival' : '[ SELECT RIVAL ]'}
      </Btn>
    </>
  )
}

export function Coaching({ s, save }: Props) {
  const pref = s.companion
  const [tone, S] = useState(pref.intensity),
    [frequency, F] = useState(pref.frequency)
  const dirty = tone !== pref.intensity || frequency !== pref.frequency
  return (
    <>
      <MessageBox s={s} />
      <Card>
        <Title>System messages</Title>
        <Note>
          Milestones covers achievements and recovery. Regular also covers routine training and missed
          days.
        </Note>
        <Choices items={frequencies} value={frequency} set={F} />
        {frequency !== 'Off' && (
          <>
            <Label>Tone</Label>
            <Choices items={intensities} value={tone} set={S} />
          </>
        )}
        <Note>
          Up to five messages stay private. Switching focus or turning messages off clears them. An
          optional local model can choose a check-in topic from your training data.
        </Note>
        <Btn disabled={!dirty} on={() => save('companion', { intensity: tone, frequency }, 'Coaching')}>
          {dirty ? 'Save preferences' : 'Settings saved'}
        </Btn>
        {pref.frequency !== 'Off' && !dirty && (
          <Btn ghost on={() => save('checkin', {}, 'Coaching')}>
            Check in
          </Btn>
        )}
      </Card>
      {pref.recent.length > 1 && (
        <Card>
          <Title>Earlier messages</Title>
          {pref.recent.slice(1).map((m) => (
            <View key={m.sequence} style={{ ...line, paddingTop: 8, gap: 4 }}>
              <Note>{new Date(m.at).toLocaleDateString()}</Note>
              <T size={14}>{m.text}</T>
            </View>
          ))}
        </Card>
      )}
    </>
  )
}
