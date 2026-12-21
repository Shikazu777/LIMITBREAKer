import React, { useState } from 'react'
import { View } from 'react-native'
import { library } from '../../packages/library'
import { AnatomyFigure, posterior } from './Anatomy'
import { Note, Sections, T, Tap, between, line, useTheme } from './ui'

const groups: Record<string, string[]> = {
  shoulders: ['Front deltoids', 'Lateral deltoids'],
  'upper back': ['Trapezius', 'Rear deltoids'],
  back: ['Latissimus dorsi', 'Trapezius'],
  core: ['Abdominals', 'Obliques'],
  'glutes and hamstrings': ['Glutes', 'Hamstrings'],
  'legs and heart': ['Quadriceps', 'Hamstrings'],
  ankles: ['Calves'],
  'shoulder mobility': ['Front deltoids', 'Rear deltoids'],
  'wall slide': ['Trapezius', 'Rear deltoids'],
  'hip mobility': ['Glutes'],
  'thoracic rotation': ['Obliques', 'Trapezius'],
  'ankle mobility': ['Calves'],
  'cat-cow': ['Lower back', 'Abdominals'],
  'gentle hamstring stretch': ['Hamstrings'],
  'hip flexor stretch': ['Hip flexors'],
  'dynamic warm-up': ['Quadriceps', 'Glutes', 'Front deltoids'],
}
function expand(group: string) {
  return group
    .toLowerCase()
    .split(', ')
    .flatMap((key) => groups[key] ?? [key[0].toUpperCase() + key.slice(1)])
}

export const ExerciseMuscles = React.memo(function ExerciseMuscles({ name }: { name: string }) {
  const entry = library.find((x) => x.name === name)!
  const primary = expand(entry.primary)
  const involved = [...new Set([...primary, ...expand(entry.secondary)])]
  const [open, toggle] = useState(false)
  const [side, setSide] = useState(posterior.includes(primary[0]) ? 'Back' : 'Front')
  const { ink } = useTheme()
  const back = side === 'Back'
  const visible = involved.filter(
    (m) => m === 'Lateral deltoids' || m === 'Forearms' || posterior.includes(m) === back,
  )
  return (
    <View style={{ gap: 6 }}>
      <Tap
        expanded={open}
        label="Muscles targeted"
        on={() => toggle(!open)}
        style={{ ...between, ...line }}
      >
        <T size={14}>Muscles targeted</T>
        <T color={ink}>{open ? '−' : '+'}</T>
      </Tap>
      {open && (
        <>
          <Sections items={['Front', 'Back']} value={side} set={setSide} />
          <AnatomyFigure
            back={back}
            full={involved.some((m) =>
              ['Glutes', 'Quadriceps', 'Calves', 'Hamstrings', 'Hip flexors'].includes(m),
            )}
            selected={visible}
          />
          <T size={14}>{visible.join(' · ') || 'Turn the model to see the highlighted areas.'}</T>
          <Note>Exercise guide only. The camera does not measure muscle activation.</Note>
        </>
      )}
    </View>
  )
})
