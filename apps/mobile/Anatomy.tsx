import React, { useId } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop, Text } from 'react-native-svg'
import { cyan } from './theme'

// Paths use a 360-unit canvas. Each outline belongs to a selectable muscle,
// independent of the camera skeleton and the exercise verification rules.
type Layer = [name: string, path: string, detail?: string]
const rear: Layer[] = [
  [
    'Trapezius',
    'M160 67 Q153 80 128 97 Q155 102 158 149 L164 171 Q175 116 216 98 L193 82 L182 64 Q174 86 160 67Z',
  ],
  [
    'Rear deltoids',
    'M122 103 C101 109 98 133 103 148 Q108 138 117 132 C125 124 133 109 122 103 Z M200 111 Q215 96 230 105 Q253 118 245 154 C232 136 211 146 200 111Z',
    'M209 105 Q235 112 240 150 M103 144 Q102 116 122 106',
  ],
  [
    'Lateral deltoids',
    'M121 103 Q98 111 102 147 L99 151 Q91 112 121 103Z M225 101 Q256 105 247 154 L244 150 Q250 111 225 101Z',
  ],
  [
    'Latissimus dorsi',
    'M115 135 C125 133 128 110 136 118 C138 149 148 159 157 181 Q156 205 145 220 Q141 206 130 185 Q117 157 115 135Z M165 180 C172 161 177 147 181 126 Q185 109 195 122 Q201 130 210 136 Q217 147 216 177 Q211 194 193 219 Q176 205 165 180Z',
    'M115 136 Q126 146 132 154 Q137 149 136 127 M118 151 Q127 160 139 154 M178 140 Q181 153 184 154 Q201 138 210 136 M176 153 Q198 165 213 150',
  ],
  [
    'Triceps',
    'M111 140 Q96 162 95 194 C106 209 117 182 121 166Z M218 145 C230 142 245 158 250 197 Q238 221 232 206 Q215 172 218 145Z',
    'M232 170 Q243 175 244 198 M102 192 Q108 184 107 164',
  ],
  [
    'Forearms',
    'M95 200 Q109 219 118 196 Q113 218 118 242 L116 266 L105 269 Q91 230 95 200Z M232 211 Q247 222 253 201 Q271 229 276 270 L265 275 Q254 251 244 240 Q236 230 232 211Z',
    'M250 208 Q260 244 272 266 M104 213 L114 260',
  ],
  [
    'Lower back',
    'M146 223 Q161 191 160 183 Q168 207 195 222 L214 239 Q182 230 169 252 Q150 228 136 240Z',
    'M161 195 Q169 222 163 237',
  ],
]
const front: Layer[] = [
  [
    'Chest',
    'M177 117 C162 107 148 109 134 121 L120 142 Q138 162 170 154 Q181 150 177 117Z',
    'M125 141 Q144 151 173 149',
  ],
  [
    'Front deltoids',
    'M132 102 C111 100 99 118 100 143 Q117 143 125 127 Q132 119 139 108Z',
    'M109 137 Q109 116 132 105',
  ],
  ['Lateral deltoids', 'M125 102 Q98 103 100 143 L94 149 Q88 112 125 102Z'],
  ['Biceps', 'M114 143 Q94 148 93 189 C110 200 125 168 121 144Z', 'M112 150 Q113 168 99 186'],
  ['Triceps', 'M96 147 Q85 160 87 194 L92 188 Q94 166 101 146Z'],
  [
    'Forearms',
    'M88 193 Q75 208 67 267 L80 270 C87 248 110 223 108 192 Q94 202 88 193Z',
    'M94 203 Q87 230 74 253',
  ],
  [
    'Abdominals',
    'M178 159 Q153 156 153 179 L178 176 Z M178 179 L153 182 L154 202 L178 199Z M178 202 L155 205 L157 222 L178 220 Z M178 223 L158 226 Q162 248 178 266Z',
  ],
  [
    'Obliques',
    'M126 152 Q136 160 150 160 Q148 206 155 228 L139 216 Q140 192 126 152Z',
    'M132 165 L145 178 M136 181 L147 192 M140 197 L148 206',
  ],
]
const legs: Layer[] = [
  ['Hip flexors', 'M139 229 Q151 238 162 285 L142 270Z'],
  [
    'Glutes',
    'M178 258 Q158 232 137 246 Q123 258 123 293 C133 322 171 313 177 299 Z',
    'M138 256 Q131 273 134 290',
  ],
  [
    'Hamstrings',
    'M124 306 C136 319 160 322 174 309 Q165 332 158 391 L148 411 L127 388 Q117 341 124 306Z',
    'M150 323 Q141 353 144 392',
  ],
  [
    'Quadriceps',
    'M128 280 Q143 275 174 308 C166 346 159 367 156 400 Q143 392 129 402 C121 378 113 329 128 280Z',
    'M135 291 Q131 353 145 390 M168 322 Q146 370 151 393',
  ],
  [
    'Calves',
    'M130 421 Q139 438 154 419 C162 444 159 466 144 492 L134 517 C131 494 110 465 130 421Z',
    'M141 435 Q132 460 138 485',
  ],
]
const backOutline =
  'M129 310 Q123 278 138 237 C141 219 139 208 129 188 L118 206 C122 229 116 241 120 267 L128 276 L129 293 L122 286 L123 307 L117 318 L107 313 L104 289 L104 269 C101 244 89 230 92 205 Q94 194 95 179 Q95 164 101 147 C96 118 108 106 126 100 C149 80 160 88 159 57 C143 24 157 4 178 4 Q211 4 213 35 L211 42 L213 52 L207 76 Q205 80 195 78 L195 85 L220 99 C241 102 255 117 248 150 Q255 170 256 189 C259 205 266 202 272 239 L281 273 L289 297 L288 312 L280 322 L274 319 L268 296 L264 302 L263 283 C251 254 232 249 229 212 L222 198 Q218 213 222 241 Q230 275 231 310'
const frontOutline =
  'M126 310 Q123 274 137 234 Q140 194 122 150 Q121 179 111 196 Q110 217 82 271 L81 292 L76 299 L74 286 L69 310 Q65 321 57 309 L56 289 L64 266 Q69 212 84 190 Q83 170 92 149 Q86 108 127 100 L158 84 L160 66 L153 50 L151 32 Q152 5 180 5 Q208 5 209 32 L207 50 L200 66 L202 84 L233 100 Q274 108 268 149 Q277 170 276 190 Q291 212 296 266 L304 289 L303 309 Q295 321 291 310 L286 286 L284 299 L279 292 L278 271 Q250 217 249 196 Q239 179 238 150 Q220 194 223 234 Q237 274 234 310'
const legOutline =
  'M137 239 C106 306 124 367 126 399 L126 419 C110 460 130 484 128 535 L116 554 L104 566 Q101 575 131 572 L147 568 L145 541 Q148 500 158 469 Q164 450 157 418 L160 398 L179 312 L181 312 L200 398 L203 418 Q196 450 202 469 Q212 500 215 541 L213 568 L229 572 Q259 575 256 566 L244 554 L232 535 C230 484 250 460 234 419 L234 399 C236 367 254 306 223 239'
export const posterior = [
  'Rear deltoids',
  'Trapezius',
  'Latissimus dorsi',
  'Lower back',
  'Glutes',
  'Hamstrings',
  'Calves',
  'Triceps',
]
export type Pointer = { name: string; label: string; primary: boolean; on: () => void }
const pins: Record<string, [number, number, number]> = {
  'Latissimus dorsi': [134, 170, 195],
  'Rear deltoids': [224, 116, 83],
  'Front deltoids': [243, 119, 88],
  Chest: [146, 134, 103],
  Triceps: [238, 178, 204],
  Abdominals: [166, 190, 215],
  Obliques: [216, 186, 153],
  Glutes: [150, 282, 265],
  Quadriceps: [143, 340, 318],
  Hamstrings: [214, 346, 316],
  Calves: [222, 457, 480],
}
export function AnatomyFigure({
  back,
  selected,
  choose,
  pointers = [],
  full = false,
}: {
  back: boolean
  selected: string[]
  choose?: (name: string) => void
  pointers?: Pointer[]
  full?: boolean
}) {
  const id = 'body' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const height = full ? 580 : 294
  const layers = (items: Layer[]) =>
    items.map(([name, d, detail]) => {
      const active = selected.includes(name)
      const press = choose && name !== 'Hip flexors' ? () => choose(name) : undefined
      return (
        <G key={name} onPress={press}>
          <Path
            d={d}
            fill={active ? 'url(#' + id + 'light)' : 'url(#' + id + 'shade)'}
            stroke={active ? '#3782A4' : '#24242B'}
            strokeWidth={active ? 1.1 : 0.5}
            strokeLinejoin="round"
          />
          {detail && (
            <Path
              d={detail}
              stroke={active ? '#55BCE5' : '#414149'}
              strokeOpacity={active ? 0.55 : 0.6}
              strokeWidth={1.25}
              fill="none"
            />
          )}
        </G>
      )
    })
  return (
    <View style={{ width: '100%', aspectRatio: 360 / height }}>
      <Svg
        viewBox={'0 0 360 ' + height}
        width="100%"
        height="100%"
        accessibilityLabel={back ? 'Posterior muscle groups' : 'Anterior muscle groups'}
      >
        <Defs>
          <LinearGradient id={id + 'base'} x1="0%" x2="95%" y2="100%">
            <Stop offset="0" stopColor="#24242C" />
            <Stop offset=".55" stopColor="#1C1C23" />
            <Stop offset="1" stopColor="#202027" />
          </LinearGradient>
          <LinearGradient id={id + 'light'} x1="0%" x2="20%" y2="100%">
            <Stop offset="0" stopColor="#347D9E" />
            <Stop offset=".55" stopColor="#23516A" />
            <Stop offset="1" stopColor="#19242F" />
          </LinearGradient>
          <LinearGradient id={id + 'shade'} x1="0%" x2="35%" y2="100%">
            <Stop offset="0" stopColor="#32323B" />
            <Stop offset="1" stopColor="#202027" />
          </LinearGradient>
        </Defs>
        <G fill={'url(#' + id + 'base)'} stroke="#44444F" strokeWidth={2.2} strokeLinejoin="round">
          {full && <Path d={legOutline} />}
          <Path d={back ? backOutline : frontOutline} />
        </G>
        <Path
          fill="#393942"
          d={
            back
              ? 'M199 43 C194 32 187 45 195 54 Q199 57 199 54 Q194 56 193 45 Q194 37 199 43 M182 61 Q189 80 195 83 L195 77Z M168 60 Q167 76 155 96 L159 112 Q151 150 161 180 Q149 116 171 92Z'
              : 'M159 63 Q180 87 201 63 Q182 98 159 63 M158 80 L177 113 L144 102 L171 106Z M202 80 L183 113 L216 102 L189 106Z'
          }
        />
        {back && layers(rear)}
        {[false, true].map((mirror) => (
          <G key={String(mirror)} transform={mirror ? 'translate(360 0) scale(-1 1)' : undefined}>
            {!back && layers(front)}
            {full && layers(legs.filter(([name]) => posterior.includes(name) === back))}
            {full && (
              <Path
                d="M132 409 Q143 418 152 409 M133 516 Q136 537 131 547"
                fill="none"
                stroke="#44444F"
                strokeWidth={1.4}
              />
            )}
          </G>
        ))}
        {pointers.map(({ name, label, primary, on }) => {
          const [x, y, ty] = pins[name]
          const left = x < 180,
            end = left ? 85 : 258,
            tx = left ? 79 : 264
          return (
            <G key={name} onPress={on}>
              <Path
                d={'M' + x + ' ' + y + ' L' + (end + (left ? 13 : -10)) + ' ' + ty + ' H' + end}
                fill="none"
                stroke="#888993"
                strokeWidth={0.85}
              />
              <Circle cx={x} cy={y} r={2.8} fill={cyan} />
              <G textAnchor={left ? 'end' : 'start'} fontFamily="InterRegular" fontSize={10}>
                <Text x={tx} y={ty - 4} fill="#F3F3F7">
                  {label.toUpperCase()}
                </Text>
                <Text x={tx} y={ty + 9} fill="#A1A1AB">
                  {primary ? 'PRIMARY' : 'FOCUS AREA'}
                </Text>
              </G>
            </G>
          )
        })}
      </Svg>
    </View>
  )
}
