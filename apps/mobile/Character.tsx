import { LinearGradient } from 'expo-linear-gradient'
import { ChevronRight, ExternalLink, MessageSquareText } from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, Linking, ScrollView, useWindowDimensions, View } from 'react-native'
import {
  comparison,
  focusFor,
  frequencies,
  intensities,
  rivals,
  type Focus,
} from '../../packages/characters'
import type { Props, State } from './client'
import { guide, regions } from './guide'
import { MuscleMap } from './MuscleMap'
import { cyan, track } from './theme'
import {
  Bar,
  between,
  border,
  Btn,
  Card,
  center,
  Choices,
  gray,
  Head,
  Item,
  Label,
  line,
  Metric,
  Note,
  row,
  Sections,
  T,
  Tap,
  Title,
  useTheme,
  white,
  Window,
} from './ui'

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
const faces = ['drive', 'brace', 'balance', 'posture']
const roster = [...rivals].sort(
  (a, b) =>
    (faces.includes(a.id) ? faces.indexOf(a.id) : 4) - (faces.includes(b.id) ? faces.indexOf(b.id) : 4),
)
function Portrait({ focus, avatar = false }: { focus: Focus; avatar?: boolean }) {
  const n = faces.indexOf(focus.id),
    scale = avatar ? 225 : 100
  return (
    <View
      style={{
        ...center,
        width: '100%',
        aspectRatio: 1,
        transform: [{ scaleX: n === 0 ? -1 : 1 }],
        overflow: 'hidden',
        backgroundColor: track,
      }}
    >
      {n < 0 ? (
        <Head size={avatar ? 16 : 75} color={gray}>
          {guide[focus.id].name
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </Head>
      ) : (
        <Image
          source={require('./assets/portraits.png')}
          resizeMode="stretch"
          style={{
            position: 'absolute',
            width: `${2 * scale}%`,
            height: `${2 * scale}%`,
            left: `${(100 - scale) / 2 - (n % 2) * scale}%`,
            top: n > 1 ? `-${scale}%` : '0%',
          }}
        />
      )}
    </View>
  )
}
function Meta({ focus }: { focus: Focus }) {
  const g = guide[focus.id]
  return focus.id === 'drive' ? (
    <T color="#BCBCC3" size={14}>
      188 cm • 86 kg •{' '}
      <T color={cyan} size={14}>
        S-Tier
      </T>
    </T>
  ) : (
    <T size={14} color={gray}>
      {[g.height, g.weight, g.edition, g.series].filter(Boolean).join('  •  ')}
    </T>
  )
}
function Tone({
  focus,
  s,
  save,
  detail = false,
}: { focus: Focus; detail?: boolean } & Pick<Props, 's' | 'save'>) {
  const intensity = s.companion.intensity
  const text =
    s.day.recovery || s.plan.rest
      ? 'Give yourself time to recover today.'
      : intensity === 'Supportive'
        ? guide[focus.id].philosophy
        : intensity === 'Strict'
          ? focus.id === 'drive'
            ? 'Still weak. But you showed up.'
            : focus.cue
          : focus.opening
  return (
    <>
      <Card style={{ gap: 7, padding: detail ? 17 : 14 }}>
        <T style={{ fontFamily: 'InterItalic' }} size={detail ? 19 : 16}>
          “{text}”
        </T>
        <Note>— {guide[focus.id].name}</Note>
      </Card>
      <View style={{ gap: 8 }}>
        <Label>Companion tone</Label>
        <Sections
          tone={detail ? 'pill' : 'rail'}
          items={intensities}
          value={intensity}
          set={(v) => save('companion', { intensity: v, frequency: s.companion.frequency })}
        />
      </View>
    </>
  )
}
export function Rivals({ s, go, save }: Props) {
  const rail = React.useRef<ScrollView>(null)
  const [more, setMore] = useState(false)
  const step = (Math.min(510, useWindowDimensions().width) - 78) / 4
  const focus = focusFor(s.companion.rival) ?? roster[0],
    active = s.companion.rival === focus.id,
    ref = guide[focus.id],
    open = () => go('Guide/' + focus.id)
  const tags =
    focus.id === 'drive' ? ['Shoulders', 'Upper Back', 'Lats'] : ref.areas.map((x) => regions[x][0])
  return (
    <>
      <Tap
        label="Rival details"
        on={open}
        style={{
          aspectRatio: 1.36,
          width: '100%',
          backgroundColor: track,
          borderRadius: 14,
          overflow: 'hidden',
          borderColor: border,
          borderWidth: 1,
          justifyContent: 'flex-start',
        }}
      >
        <Portrait focus={focus} />
        <LinearGradient
          colors={['#08080A00', '#08080AEC']}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '44%' }}
        />
        <View
          style={{
            position: 'absolute',
            left: 12,
            top: 12,
            backgroundColor: '#24242ADD',
            borderWidth: 1,
            borderColor: '#38383F',
            borderRadius: 5,
            paddingHorizontal: 7,
            paddingVertical: 4,
          }}
        >
          <Label size={10} strong>
            {active ? 'Selected rival' : 'Rival preview'}
          </Label>
        </View>
        <View style={{ position: 'absolute', left: 15, bottom: 15, right: 15, gap: 4 }}>
          <Head size={24}>{ref.name}</Head>
          <Meta focus={focus} />
        </View>
      </Tap>
      <View style={{ gap: 9 }}>
        <Label>Select Rival</Label>
        <View style={{ ...row, gap: 0 }}>
          <ScrollView
            ref={rail}
            style={{ flex: 1 }}
            onScroll={(e) => setMore(e.nativeEvent.contentOffset.x > step)}
            scrollEventThrottle={80}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={step}
            decelerationRate="fast"
          >
            {roster.map((r, i) => (
              <Tap
                key={r.id}
                label={guide[r.id].name}
                on={() => go('Guide/' + r.id)}
                selected={r.id === s.companion.rival}
                style={{ alignItems: 'center', gap: 5, width: step }}
              >
                <View
                  style={{
                    width: 53,
                    height: 53,
                    borderRadius: 28,
                    padding: 2,
                    borderWidth: 2,
                    borderColor: r.id === focus.id ? cyan : border,
                  }}
                >
                  <View style={{ borderRadius: 25, overflow: 'hidden' }}>
                    <Portrait focus={r} avatar />
                  </View>
                </View>
                <T size={12} color={r.id === focus.id ? white : gray}>
                  {['Toji', 'Jinwoo', 'Zoro', 'Gojo'][i] ?? guide[r.id].name.split(' ')[0]}
                </T>
              </Tap>
            ))}
          </ScrollView>
          <Tap
            label={more ? 'Previous rivals' : 'More rivals'}
            style={{ width: 44, ...center }}
            on={() => rail.current?.scrollTo({ x: more ? 0 : step * 3, animated: true })}
          >
            <ChevronRight
              size={18}
              color={gray}
              style={{ transform: [{ rotate: more ? '180deg' : '0deg' }] }}
            />
          </Tap>
        </View>
      </View>
      <Tap on={open} label="Target muscle focus">
        <Card style={{ gap: 7 }}>
          <Label>Target Focus</Label>
          <T bold size={15}>
            Target: {tags.slice(0, -1).join(', ')} &amp; {tags.at(-1)}
          </T>
          <View style={{ ...row, flexWrap: 'wrap', gap: 6 }}>
            {tags.map((t) => (
              <View
                key={t}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 18,
                  backgroundColor: '#192C37',
                }}
              >
                <T size={12} color={cyan}>
                  {t}
                </T>
              </View>
            ))}
          </View>
        </Card>
      </Tap>
      <Tone focus={focus} s={s} save={save} />
      {!active && <Btn on={open}>Choose a rival</Btn>}
      <Card>
        <Item name="System coaching" right={s.companion.frequency} on={() => go('Coaching')} />
        {active && (
          <>
            <MessageBox s={s} />
            <Label>Adaptation • {Math.floor(adaptation(s, focus))}% of last verified target</Label>
            <Bar value={adaptation(s, focus)} />
            <Benchmark s={s} focus={focus} />
            <Note>
              {s.plan.rest || s.day.recovery ? 'Recovery day. Your baseline will wait.' : focus.cue}
            </Note>
            <View style={between}>
              <Tap on={open}>
                <T size={14} color={cyan}>
                  View focus
                </T>
              </Tap>
              <Tap on={() => save('rival', { rival: null })}>
                <Note>Remove rival</Note>
              </Tap>
            </View>
          </>
        )}
      </Card>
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
      <View style={{ gap: 8 }}>
        <Head size={32}>{ref.name}</Head>
        <Meta focus={focus} />
        <Label>
          {active ? 'Selected companion' : 'Rival preview'} //{' '}
          {focus.id === 'drive' ? 'Assassin archetype' : focus.name}
        </Label>
      </View>
      {section === 'X-ray' ? (
        <>
          <MuscleMap areas={ref.areas}>
            <Tone detail s={s} save={save} focus={focus} />
          </MuscleMap>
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
            {focus.id === 'drive'
              ? 'The height, weight and tier shown are illustrative training references. '
              : ''}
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
      <Btn on={() => (active ? go('Rivals') : save('rival', { rival: focus.id }, 'Rivals'))}>
        {active ? 'View active rival' : 'Select Rival'}
      </Btn>
      <Sections items={['X-ray', 'Backstory', 'Rival']} value={section} set={setSection} />
      <Note>
        {focus.id === 'drive' ? 'Height, weight and tier are illustrative values from the design. ' : ''}
        Muscle highlights show training priorities, not measured anatomy.
      </Note>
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
