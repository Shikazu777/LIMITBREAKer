import React, { useState } from 'react'
import { Image, Platform } from 'react-native'
import { capture } from './Photos'
import { api, type Props } from './client'
import { vault } from './device'
import { Btn, Card, Choices, Field, Note, T, Title } from './ui'
import { foods, estimatePlate } from '../../packages/nutrition'
import { mealTypes } from '../../packages/rules'
export function Capture({ save, run, go }: Props) {
  const [photo, P] = useState(''),
    [type, Tp] = useState('Lunch'),
    [keep, K] = useState(false)
  const [result, R] = useState<{ capture: string; verified: boolean }>()
  const [items, I] = useState<{ name: string; grams: number; confidence: number }[]>([])
  const [active, A] = useState(0),
    [filter, F] = useState('')
  const totals = estimatePlate(items)
  const [busy, B] = useState(false)
  function add(name: string) {
    const copy = [...items]
    copy[active] = { name, grams: foods.find((x) => x.name === name)!.servingGrams, confidence: 0 }
    I(copy)
    F('')
    A(-1)
  }
  return (
    <>
      <Title>Meal camera</Title>
      {!photo ? (
        <>
          <Note>
            Frame the whole plate in good light. Keep people, documents and private details out of the
            frame.
          </Note>
          <Btn
            on={() =>
              run(async () => {
                const data = await capture()
                if (data) P(data)
              })
            }
          >
            Take photo
          </Btn>
        </>
      ) : (
        <>
          <Image
            source={{ uri: 'data:image/jpeg;base64,' + photo }}
            style={{ height: 160, borderRadius: 12 }}
          />
          {!result ? (
            <>
              <Note>
                Send this image to your development server for local analysis? Only the estimates and a
                duplicate check are retained there.
              </Note>
              <Btn
                disabled={busy}
                on={() =>
                  run(async () => {
                    B(true)
                    try {
                      const r = await api('scan', { image: photo, consent: true })
                      R(r)
                      I(r.items)
                      A(r.items.length ? -1 : 0)
                    } finally {
                      B(false)
                    }
                  })
                }
              >
                {busy ? 'Analysing…' : 'Agree and analyse'}
              </Btn>
              <Btn ghost on={() => P('')}>
                Retake
              </Btn>
            </>
          ) : (
            <>
              <Choices items={mealTypes} value={type} set={Tp} />
              <Note>
                {result.verified
                  ? 'Photo recognised · check the estimates.'
                  : 'Uncertain or local model unavailable. Confirm the food and portions. Private log only.'}
              </Note>
              {items.map((x, i) => (
                <Card key={i}>
                  <T bold>
                    {x.name} ·{' '}
                    {x.confidence ? Math.round(100 * x.confidence) + '% model confidence' : 'Corrected'}
                  </T>
                  <Field
                    number
                    title="Estimated grams"
                    value={x.grams ? String(x.grams) : ''}
                    set={(v) => I(items.map((y, j) => (j === i ? { ...y, grams: Number(v) || 0 } : y)))}
                  />
                  <Btn ghost on={() => A(i)}>
                    Change food
                  </Btn>
                  <Btn
                    ghost
                    on={() => {
                      I(items.filter((_, j) => j !== i))
                      A(-1)
                    }}
                  >
                    Remove
                  </Btn>
                </Card>
              ))}
              {active >= 0 ? (
                <>
                  <Field title="Find food" value={filter} set={F} />
                  <Choices
                    items={foods
                      .filter((f) => f.name.toLowerCase().includes(filter.toLowerCase()))
                      .map((f) => f.name)}
                    value=""
                    set={add}
                  />
                </>
              ) : (
                <Btn ghost disabled={items.length >= 10} on={() => A(items.length)}>
                  Add food
                </Btn>
              )}
              <Card>
                <Title>Estimated · {totals.kcal} kcal</Title>
                <T>
                  {totals.protein} g protein · {totals.carbs} g carbs · {totals.fat} g fat
                </T>
                <Note>
                  {totals.fibre} g fibre · {totals.sugar} g sugar · {totals.sodium} mg sodium
                </Note>
                <Note>
                  Portions, oil and hidden ingredients can change these estimates substantially.
                </Note>
              </Card>
              {Platform.OS !== 'web' && (
                <Btn ghost on={() => K(!keep)}>
                  {keep ? 'Keep a private copy until sign-out ✓' : 'Keep private device copy (last 10)'}
                </Btn>
              )}
              <Btn
                disabled={!items.length || items.some((x) => x.grams < 1 || x.grams > 2000)}
                on={() => runPlate()}
              >
                Confirm meal
              </Btn>
            </>
          )}
        </>
      )}
      <Btn ghost on={() => go('Meals')}>
        Back to nutrition
      </Btn>
    </>
  )
  async function runPlate() {
    if (keep && result)
      try {
        const saved = (await vault('mealPhoto')) ?? {}
        await vault('mealPhoto', {
          ...Object.fromEntries(Object.entries(saved).slice(-9)),
          [result.capture]: photo,
        })
      } catch {
        return run(async () => {
          throw Error('Unable to store photo. Disable retention to continue.')
        })
      }
    await save('plate', { capture: result?.capture, type, items }, 'Meals')
  }
}
