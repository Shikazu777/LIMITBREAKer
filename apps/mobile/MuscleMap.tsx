import React, { useState } from 'react'
import { View } from 'react-native'
import { regions, type Region } from './guide'
import { AnatomyFigure, posterior } from './Anatomy'
import { Card, Head, Note, T, Tap, gray, row, useTheme } from './ui'

const names: Record<Region, string> = {
  chest: 'Chest',
  deltoids: 'Front deltoids',
  triceps: 'Triceps',
  abs: 'Abdominals',
  obliques: 'Obliques',
  'upper-back': 'Latissimus dorsi',
  quadriceps: 'Quadriceps',
  gluteal: 'Glutes',
  hamstring: 'Hamstrings',
  calves: 'Calves',
}
const behind = (area: Region) => posterior.includes(names[area])
export function MuscleMap({ areas, children }: { areas: Region[]; children: React.ReactNode }) {
  const [selected, select] = useState(areas[0])
  const [back, B] = useState(
    behind(areas[0]) || (areas[0] === 'deltoids' && areas.includes('upper-back')),
  )
  const [tips, open] = useState(false)
  const { ink } = useTheme()
  const muscle = (a: Region) => (a === 'deltoids' && back ? 'Rear deltoids' : names[a])
  const visible = areas.filter((a) => a === 'deltoids' || behind(a) === back)
  const full = visible.some((a) => ['quadriceps', 'gluteal', 'hamstring', 'calves'].includes(a))
  const show = (a: Region) => {
    select(a)
    if (a !== 'deltoids') B(behind(a))
    open(true)
  }
  const pointers = [...new Set([selected, ...visible])].filter((a) => visible.includes(a)).slice(0, 2)
  const [label, movement, tip] = regions[selected]
  return (
    <>
      <View style={{ gap: 5 }}>
        <AnatomyFigure
          back={back}
          full={full}
          selected={pointers.flatMap((a) =>
            a === 'deltoids' ? [muscle(a), 'Lateral deltoids'] : [muscle(a)],
          )}
          choose={(name) => {
            const a = visible.find(
              (a) => muscle(a) === name || (name === 'Lateral deltoids' && a === 'deltoids'),
            )
            if (a) show(a)
          }}
          pointers={pointers.map((a) => ({
            name: muscle(a),
            label: a === 'upper-back' ? 'Back & lats' : regions[a][0],
            primary: a === areas[0],
            on: () => show(a),
          }))}
        />
        <Tap
          style={{ alignItems: 'center', minHeight: 38 }}
          label={back ? 'Front' : 'Back view'}
          on={() => {
            B(!back)
            open(false)
          }}
        >
          <T color={gray} size={12}>
            Target Muscle Focus Matrix ·{' '}
            <T size={12} color={ink}>
              {back ? 'Front' : 'Back view'}
            </T>
          </T>
        </Tap>
      </View>
      {tips && (
        <Card>
          <Head size={17}>
            {label} · {movement}
          </Head>
          <Note>{tip}</Note>
        </Card>
      )}
      {children}
      <View style={{ ...row, justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
        {areas.map((a) => (
          <Tap key={a} on={() => show(a)} selected={selected === a && visible.includes(a)}>
            <T size={13} color={a === selected && visible.includes(a) ? ink : gray}>
              {regions[a][0]}
            </T>
          </Tap>
        ))}
      </View>
    </>
  )
}
