import React, { useState, useEffect, useRef } from 'react'
import { View, Animated, AccessibilityInfo } from 'react-native'
import {
  Bell,
  BicepsFlexed,
  HeartPulse,
  Dumbbell,
  Brain,
  Medal,
  Layers,
  Wallet,
  ChevronRight,
  Check,
  Square,
  CircleDashed,
} from 'lucide-react-native'
import {
  Art,
  T,
  Title,
  Note,
  Btn,
  Card,
  Tap,
  Bar,
  Item,
  green,
  gray,
  white,
  row,
  between,
  center,
  line,
  border,
} from './ui'
import { tasks } from '../../packages/rules'
import type { Props } from './client'
export function Home({ s, go }: Props) {
  const { p, day, stats, history, estimate, plan } = s
  const rank = history[0] ?? estimate
  const hr = new Date().getHours()
  const rest = plan.rest || day.recovery
  const desc = [
    rest
      ? 'Recovery day'
      : plan.exercise +
        ' · ' +
        plan.targets[plan.exercise] +
        (plan.exercise === 'Plank' ? ' seconds' : ' reps'),
    day.meals.length + ' logged today',
    day.water / 1000 + ' / 2 L',
    'Gentle movement',
    'At your own pace',
    'Check in with your body',
    'Prepare for sleep',
    'Reflect on your day',
  ]
  return (
    <>
      <View
        style={{
          height: 193,
          marginBottom: -16,
          marginHorizontal: -14,
          paddingHorizontal: 25,
          paddingTop: 16,
          gap: 22,
        }}
      >
        <Art />
        <View style={between}>
          <T size={18} style={{ letterSpacing: 4 }}>
            LIMITBREAK
          </T>
          <Tap label="Notifications" on={() => go('Reminders')} style={{ padding: 6 }}>
            <Bell size={25} color={white} strokeWidth={1.7} />
          </Tap>
        </View>
        <View style={{ maxWidth: '68%' }}>
          <T size={23} color="#d2d1d5">
            Good {hr < 12 ? 'Morning' : hr < 17 ? 'Afternoon' : 'Evening'},
          </T>
          <T bold size={28}>
            {p.profile.name}.
          </T>
          <View
            style={{ marginTop: 12, width: 65, height: 3, backgroundColor: green, borderRadius: 5 }}
          />
        </View>
      </View>
      <Tap on={() => go('Assessment')}>
        <Card style={{ padding: 16, gap: 17 }}>
          <View style={between}>
            <View>
              <T size={26} bold color="#dddddf">
                Rank{' '}
                <T size={27} color={green} bold>
                  {rank.rank}
                </T>
              </T>
              <Note>{history.length ? 'Official class' : 'Awakening Class'}</Note>
            </View>
            <T size={history[0]?.position ? 19 : 14} color={history[0]?.position ? white : gray}>
              {history[0]?.position ? '#' + history[0].position.toLocaleString() : 'Provisional'}
            </T>
          </View>
          <Bar value={(stats.xp % 250) / 2.5} />
          <View style={row}>
            {[BicepsFlexed, HeartPulse, Dumbbell, Brain].map((Icon, i) => (
              <View
                key={i}
                style={{ flex: 1, ...center, gap: 4, borderLeftWidth: i ? 1 : 0, borderColor: border }}
              >
                <View style={{ ...row, gap: 6 }}>
                  <Icon size={16} color={white} />
                  <T color={gray} size={13}>
                    {['STR', 'END', 'AGI', 'DIS'][i]}
                  </T>
                </View>
                <T size={21} bold>
                  {stats.attributes[i]}
                </T>
              </View>
            ))}
          </View>
        </Card>
      </Tap>
      <Card style={{ gap: 0, paddingBottom: 4 }}>
        <View style={{ ...between, paddingBottom: 15 }}>
          <Title>Today’s Quests</Title>
          <T color={gray}>{day.done.length}/8</T>
        </View>
        {tasks.map((name, i) => (
          <Item
            key={name}
            name={name}
            sub={desc[i]}
            done={day.done.includes(i)}
            icon={
              i === 0 && !day.done.includes(0) ? <CircleDashed color={green} size={28} /> : undefined
            }
            on={() => go(['Train', 'Meals', 'Water'][i] ?? name)}
          />
        ))}
      </Card>
      <Btn ghost on={() => go('Coach')}>
        Talk to your coach
      </Btn>
    </>
  )
}
function Victory() {
  const scale = useRef(new Animated.Value(1)).current
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!reduced) {
        scale.setValue(0.55)
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()
      }
    })
  }, [])
  return (
    <Animated.View style={{ ...center, gap: 12, paddingVertical: 14, transform: [{ scale }] }}>
      <Medal size={50} color="#ffcf74" />
      <Title>Victory · Medal unlocked</Title>
      <T color={green}>+500 XP · ₹30 simulated</T>
    </Animated.View>
  )
}
export function Story({ s, save }: Props) {
  const [index, set] = useState(s.week),
    [time, tick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => tick((x) => x + 1), 60000)
    return () => clearInterval(timer)
  }, [])
  const v = s.battles[index],
    remaining = index * 7 + v.length - s.n
  const date = new Date(s.now + time * 60000)
  const local = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: s.p.profile.zone,
  })
    .format(date)
    .split(':')
    .map(Number)
  const hours = Math.floor(24 - local[0] - local[1] / 60)
  return (
    <>
      {s.week > 0 && (
        <View style={between}>
          <Tap on={() => set(index - 1)} disabled={!index}>
            <T color={green}>Previous</T>
          </Tap>
          <Note>{v.arc}</Note>
          <Tap on={() => set(index + 1)} disabled={index === s.week}>
            <T color={green}>Next</T>
          </Tap>
        </View>
      )}
      <Card style={{ padding: 0, gap: 0 }}>
        <View style={{ height: 225, padding: 18, justifyContent: 'flex-end', gap: 12 }}>
          <Art shadow />
          <View
            style={{
              position: 'absolute',
              top: 17,
              right: 15,
              backgroundColor: '#19191bbb',
              padding: 8,
              borderRadius: 11,
              borderWidth: 1,
              borderColor: '#626266',
            }}
          >
            <T size={14}>Week {index + 1}</T>
          </View>
          <View style={{ width: '80%' }}>
            <T bold size={17}>
              Weekly Threat
            </T>
            <T bold size={27}>
              {v.name}
            </T>
            <T size={15}>{index === 0 ? 'Your past self.' : v.arc}</T>
          </View>
          <View
            style={{
              ...center,
              alignSelf: 'center',
              width: '58%',
              backgroundColor: '#0a0a0ce6',
              padding: 8,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: '#343438',
            }}
          >
            <Note>{v.won ? 'Encounter' : remaining < 0 ? 'Battle' : 'Arrives in'}</Note>
            <T bold size={23}>
              {v.won ? 'Cleared' : remaining < 0 ? 'Available' : remaining + 'd ' + hours + 'h'}
            </T>
          </View>
        </View>
        <View style={{ ...line, margin: 16, marginTop: 4, paddingTop: 10, gap: 8 }}>
          <View style={between}>
            <T>Preparation Progress</T>
            <T size={22} bold>
              {v.progress}%
            </T>
          </View>
          <Bar large value={v.progress} />
        </View>
      </Card>
      {v.won ? (
        <Victory />
      ) : (
        remaining < 0 && (
          <>
            <Btn on={() => save('battle', { week: index })}>
              {v.ready ? 'Resolve encounter' : 'Try rematch'}
            </Btn>
            {!v.ready && (
              <Note>A later successful week can unlock a rematch. No extra workout required.</Note>
            )}
          </>
        )
      )}
      <Card style={{ padding: 12 }}>
        <Title>Victory Rewards</Title>
        <View style={row}>
          {[Medal, Layers, Wallet].map((Icon, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                ...center,
                paddingVertical: 12,
                gap: 7,
                borderRadius: 13,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: '#0d0d10',
              }}
            >
              <Icon size={27} color={i ? white : '#ffd478'} strokeWidth={1.6} />
              <T size={14}>{['Medal', '+500 XP', '₹30 sim.'][i]}</T>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <T bold size={17}>
          Weekly Goals <T size={15}>(75% to Win)</T>
        </T>
        <View style={{ ...line, paddingTop: 10, gap: 16 }}>
          {v.goals.map((n, i) => (
            <View key={i} style={row}>
              {n === v.length ? <Check color={green} size={21} /> : <Square size={21} color={gray} />}
              <View style={{ flex: 1 }}>
                <T size={15}>
                  {['Training or adapted rest', 'Log meals', 'Daily review', 'Recovery'][i]}
                </T>
              </View>
              <Note>
                {n}/{v.length}
              </Note>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <Title>{v.arc}</Title>
        <T>
          {index === 0
            ? 'A shadow steps out of the mirror. It knows where you started. Every day you show up, you move beyond its reach.'
            : 'The gate is guarded by ' +
              v.name +
              '. Your last chapter set the challenge. Keep your rhythm to open the next gate.'}
        </T>
        <Note>Frozen rival attributes · {v.enemy.join(' / ')}</Note>
        <Note>Yours · {s.stats.attributes.join(' / ')}</Note>
      </Card>
    </>
  )
}
