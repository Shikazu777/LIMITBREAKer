import { Activate } from './Custom'
import { LinearGradient } from 'expo-linear-gradient'
import { stills, illustrated, sheet } from './stills'
import { ChevronRight, ExternalLink, MessageSquareText } from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, Linking, View, ScrollView, useWindowDimensions } from 'react-native'
import {
  comparison,
  focusFor,
  frequencies,
  greeting,
  tones,
  type Focus,
} from '../../packages/characters'
import type { Props, State } from './client'
import { guide, regions } from './guide'
import { MuscleMap } from './MuscleMap'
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
const order: Focus['id'][] = ['drive', 'brace', 'balance', 'posture', 'stride', 'press', 'base']
const roster = order.map((id) => focusFor(id)!)
const shortNames = ['Toji', 'Jinwoo', 'Zoro', 'Gojo', 'Levi', 'Baki', 'Lee']
function Portrait({ focus, avatar = false }: { focus: Focus; avatar?: boolean }) {
  const tile = illustrated[focus.id],
    still = stills[focus.id]
  const name = guide[focus.id].name
  if (still)
    return (
      <Image
        source={still.source}
        accessibilityLabel={name + ' · ' + still.series + ' · ' + still.episode}
        resizeMode="cover"
        style={{ width: '100%', height: '100%' }}
      />
    )
  if (tile === undefined)
    return (
      <View style={{ ...center, flex: 1, backgroundColor: '#192630' }}>
        <Head color="#82AEC4" size={avatar ? 16 : 66}>
          {name
            .split(' ')
            .map((n) => n[0])
            .join('')}
        </Head>
      </View>
    )
  const scale = avatar ? 218 : 100
  return (
    <View
      style={{
        width: '100%',
        aspectRatio: 1,
        overflow: 'hidden',
        transform: [{ scaleX: tile === 0 ? -1 : 1 }],
      }}
    >
      <Image
        source={sheet}
        accessibilityLabel={name + ' · design illustration'}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          width: `${scale * 2}%`,
          height: `${scale * 2}%`,
          left: `${(100 - scale) / 2 - (tile % 2) * scale}%`,
          top: tile > 1 ? `-${scale}%` : '0%',
        }}
      />
    </View>
  )
}
function Voice({
  s,
  save,
  focus,
  detail = false,
}: Pick<Props, 's' | 'save'> & { focus: Focus; detail?: boolean }) {
  const tone = s.companion.tone ?? 'Balanced'
  const resting =
    s.plan.rest ||
    s.day.recovery ||
    s.day.sessions.some((x) => x.effort === 'Pain' || x.effort === 'Hard') ||
    s.day.review === 'Tired'
  return (
    <>
      <Card style={{ gap: 8, padding: detail ? 17 : 14 }}>
        <T size={detail ? 19 : 15} style={{ fontFamily: 'InterItalic' }}>
          “{resting ? 'Recovery comes first. Take today to rest.' : greeting(focus, tone)}”
        </T>
        <Note>— {guide[focus.id].name}</Note>
      </Card>
      <View style={{ gap: 8 }}>
        <Label size={12}>Companion tone</Label>
        <Sections
          tone={detail ? 'pill' : 'rail'}
          items={[...tones]}
          value={tone}
          set={(value) => {
            if (value !== tone) void save('companion', { frequency: s.companion.frequency, tone: value })
          }}
        />
      </View>
    </>
  )
}
function Meta({ focus }: { focus: Focus }) {
  const { accent: cyan } = useTheme()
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
export function Rivals({ s, go, save }: Props) {
  const { accent: cyan } = useTheme()
  const rail = React.useRef<ScrollView>(null)
  const [more, setMore] = useState(false)
  const { width, height } = useWindowDimensions()
  const step = (Math.min(510, width) - 78) / 4
  const focus = focusFor(s.companion.rival) ?? roster[0],
    active = s.p.activeRivals?.includes(focus.id),
    ref = guide[focus.id],
    open = () => go('Guide/' + focus.id)
  const tags =
    focus.id === 'drive' ? ['Shoulders', 'Upper Back', 'Lats'] : ref.areas.map((x) => regions[x][0])
  return (
    <>
      <View style={{ gap: 14 }}>
        <Tap
          label="Rival details"
          on={open}
          style={{
            aspectRatio: height < 865 ? 1.26 : 1.21,
            width: '100%',
            backgroundColor: '#131419',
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
                  selected={s.p.activeRivals?.includes(r.id)}
                  style={{ alignItems: 'center', gap: 5, width: step }}
                >
                  <View
                    style={{
                      width: Math.min(54, step - 6),
                      height: Math.min(54, step - 6),
                      borderRadius: 28,
                      padding: 2,
                      borderWidth: 2,
                      borderColor: r.id === focus.id ? cyan : border,
                    }}
                  >
                    <View style={{ flex: 1, borderRadius: 25, overflow: 'hidden' }}>
                      <Portrait focus={r} avatar />
                    </View>
                  </View>
                  <T size={12} color={r.id === focus.id ? white : gray}>
                    {shortNames[i]}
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
        <Tap on={() => go('Guide/' + focus.id + '/X-ray')} label="Target muscle focus">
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
        <Voice s={s} save={save} focus={focus} />
      </View>
      <Card>
        <Label>Active rivals · {s.p.activeRivals?.length ?? 0}/2</Label>
        {(s.p.activeRivals ?? []).map((id) => {
          const f = focusFor(id)
          return (
            <Item
              key={id}
              name={f ? guide[f.id].name : (s.p.custom?.find((x) => x.id === id)?.name ?? 'Custom')}
              on={() => go((f ? 'Guide/' : 'Custom/') + id)}
            />
          )
        })}
        {(s.p.custom ?? [])
          .filter((x) => !s.p.activeRivals?.includes(x.id))
          .map((x) => (
            <Item key={x.id} name={x.name} on={() => go('Custom/' + x.id)} />
          ))}
        <Btn ghost on={() => go('Custom')}>
          Create Rival
        </Btn>
      </Card>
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
              <Tap on={() => save('deactivate', { id: focus.id })}>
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
    active = s.p.activeRivals?.includes(focus.id)
  const [section, setSection] = useState(route.endsWith('/X-ray') ? 'X-ray' : 'Overview')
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
      {section === 'Overview' ? (
        <>
          {(stills[focus.id] || illustrated[focus.id] !== undefined) && (
            <View style={{ aspectRatio: 1.35, overflow: 'hidden', borderRadius: 14 }}>
              <Portrait focus={focus} />
            </View>
          )}
          <Card>
            <Title>{focus.name}</Title>
            <T>{ref.bio}</T>
            <Note>{ref.philosophy}</Note>
            <Label>
              {focus.exercise === 'Plank' ? 'Endurance · stability' : 'Strength · control'} ·{' '}
              {s.p.profile.experience === 'New' ? 'Foundation' : 'Moderate'}
            </Label>
            <T>{ref.areas.map((x) => regions[x][0]).join(' · ')}</T>
            <Note>
              {focus.voice} · {focus.opening}
            </Note>
          </Card>
          <Btn
            ghost
            on={() => {
              go(route)
              setSection('X-ray')
            }}
          >
            Inspect
          </Btn>
        </>
      ) : section === 'X-ray' ? (
        <>
          <MuscleMap areas={ref.areas}>
            <Voice s={s} save={save} focus={focus} detail />
            <Card>
              <Label>
                Primary · {focus.id === 'drive' ? 'Upper back & lats' : regions[ref.areas[0]][0]}
              </Label>
              <Note>
                Secondary ·{' '}
                {ref.areas
                  .slice(1)
                  .map((x) => regions[x][0])
                  .join(', ')}
              </Note>
              <T>
                {focus.exercise} × {s.plan.targets[focus.exercise]} ·{' '}
                {s.p.profile.experience === 'New' ? 'Foundation' : 'Moderate'}
              </T>
              <Note>
                {focus.id === 'drive'
                  ? 'The tracked push-up trains pressing and support. Use the library for separate back exercises. '
                  : ''}
                {focus.cue} One reduced rival set on eligible days. Rest and fatigue override this plan.
              </Note>
            </Card>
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
            Eligible future sessions alternate between active rivals. There is no reward for exceeding a
            previous count.
          </Note>
        </Card>
      )}
      <Activate s={s} go={go} save={save} id={focus.id} />
      {section !== 'Overview' && (
        <Sections items={['X-ray', 'Backstory', 'Rival']} value={section} set={setSection} />
      )}
      <Note>
        {focus.id === 'drive' ? 'Height, weight and tier are illustrative values from the design. ' : ''}
        Muscle highlights show training priorities, not measured anatomy.
      </Note>
      {section === 'Rival' && (
        <>
          <Window title="Companion">
            <Note>{focus.voice}</Note>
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
  const [frequency, F] = useState(pref.frequency)
  const dirty = frequency !== pref.frequency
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
        <Note>
          Up to five messages stay private. Switching focus or turning messages off clears them. An
          optional local model can choose a check-in topic from your training data.
        </Note>
        <Btn disabled={!dirty} on={() => save('companion', { frequency }, 'Coaching')}>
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
