import React, { useState } from 'react'
import { View } from 'react-native'
import type { Slug } from 'react-native-body-highlighter'
import { bodyBack } from 'react-native-body-highlighter/dist/assets/bodyBack'
import { bodyFront } from 'react-native-body-highlighter/dist/assets/bodyFront'
import Svg, { Circle, Defs, Text as Glyph, LinearGradient, Path, Stop } from 'react-native-svg'
import { regions, type Region } from './guide'
import { body } from './theme'
import { Card, Head, Note, T, Tap, gray, row, useTheme } from './ui'
export function MuscleMap({ areas, children }: { areas: Region[]; children: React.ReactNode }) {
  const upper = areas.includes('deltoids') && areas.includes('upper-back')
  const [selected, select] = useState<Region>(upper ? 'upper-back' : areas[0])
  const { ink, accent } = useTheme()
  const appearsBehind = (area: Region) => !bodyFront.some((p) => p.slug === area)
  const [back, B] = useState(appearsBehind(selected))
  const [tips, open] = useState(false)
  function show(a: Region) {
    open(true)
    select(a)
    B(appearsBehind(a))
  }
  const [label, movement, tip] = regions[selected]
  const isArea = (slug?: Slug): slug is Region => areas.includes(slug as Region)
  return (
    <View style={{ gap: 6 }}>
      <View style={{ width: '100%', aspectRatio: upper ? 1.22 : 1.03 }}>
        {upper && back ? (
          <BackFocus
            choose={(region) => {
              select(region)
              open(true)
            }}
          />
        ) : (
          <Svg
            width="100%"
            height="100%"
            viewBox={upper ? '-78 46 880 722' : back ? '340 0 1492 1448' : '-384 0 1492 1448'}
            accessibilityLabel={back ? 'Posterior muscle groups' : 'Anterior muscle groups'}
          >
            <Defs>
              <LinearGradient id="muscles" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0" stopColor="#277FAA" />
                <Stop offset="1" stopColor="#1B2630" />
              </LinearGradient>
            </Defs>
            {[back ? bodyBack : bodyFront].map((parts) => (
              <React.Fragment key={String(back)}>
                {parts.map(({ path, slug }) => {
                  const highlight = isArea(slug),
                    chosen = selected === slug
                  return Object.values(path ?? {})
                    .flat()
                    .map((d, j) => (
                      <Path
                        key={slug! + j}
                        d={d}
                        onPress={
                          highlight
                            ? () => {
                                select(slug)
                                open(true)
                              }
                            : undefined
                        }
                        fill={highlight ? 'url(#muscles)' : '#212127'}
                        stroke={chosen ? accent : highlight ? '#3981A4' : '#43434B'}
                        strokeWidth={chosen ? 4 : 2.8}
                      />
                    ))
                })}
              </React.Fragment>
            ))}
          </Svg>
        )}
      </View>
      <Tap
        style={{ alignItems: 'center', minHeight: 32 }}
        label={back ? 'Front' : 'Back view'}
        on={() => B(!back)}
      >
        <T color={gray} size={12}>
          Target Muscle Focus Matrix •{' '}
          <T size={12} color={ink}>
            {back ? 'Front' : 'Back view'}
          </T>
        </T>
      </Tap>
      <View style={{ gap: 24, marginTop: 14, marginBottom: 40 }}>{children}</View>
      <View style={{ ...row, justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
        {areas.map((a) => (
          <Tap key={a} on={() => show(a)} selected={selected === a} style={{ minHeight: 34 }}>
            <T size={12} color={a === selected ? ink : gray}>
              {regions[a][0]}
            </T>
          </Tap>
        ))}
      </View>
      {tips && (
        <Card>
          <Head size={17}>
            {label} · {movement}
          </Head>
          <Note>{tip}</Note>
        </Card>
      )}
    </View>
  )
}

function BackFocus({ choose }: { choose: (region: Region) => void }) {
  const { accent } = useTheme()
  const shoulder = () => choose('deltoids'),
    lats = () => choose('upper-back')
  return (
    <Svg viewBox="0 0 848 690" width="100%" height="100%" accessibilityLabel="Posterior muscle groups">
      <Defs>
        <LinearGradient id="lats" x1="0%" x2="0%" y1="0%" y2="100%">
          <Stop offset="0%" stopColor="#2B6078" />
          <Stop offset="50%" stopColor="#26495A" />
          <Stop offset="100%" stopColor="#20232A" />
        </LinearGradient>
      </Defs>
      <Path
        d="M248 693C248 626 211 558 215 480C231 408 216 405 241 340C228 259 275 239 299 234C343 198 380 200 377 130C330 39 384 0 425 4Q500 5 504 77L500 95Q507 121 491 169Q487 181 461 176L461 193L514 225C591 241 592 306 582 348Q598 394 602 441C650 530 632 566 680 693H623L624 655C588 565 555 569 542 468L527 442C507 512 538 516 525 569Q540 626 548 693H303L299 648L284 629C270 556 293 561 278 480Q296 449 302 428Q340 478 327 553Q300 610 300 654L304 693"
        fill="#1E1E24"
        stroke="#3E3E46"
        strokeWidth={5}
      />
      <Path
        fill="#303037"
        d="M469 93C459 58 435 108 459 125Q466 128 467 119C451 130 447 64 469 93M460 139L461 192Q440 181 427 143Q441 200 501 217L463 191L465 172L485 173Q463 157 460 139M399 137Q394 177 367 215C384 239 339 253 378 421C350 249 382 240 403 210ZM519 225C429 251 407 231 418 335Q428 264 455 252ZM299 236Q350 250 317 314Q327 264 299 236M246 395Q232 408 219 471Q228 535 246 460Q258 442 246 395M545 389Q529 422 559 490Q595 506 574 437Q574 410 545 389M590 473Q597 535 637 640L591 488Q612 507 632 549Q622 500 590 473M379 438Q399 517 385 559Q407 510 379 438M403 586Q457 521 520 571Q461 528 403 586M381 614Q369 665 393 700H385Q366 664 381 614M337 549Q350 560 368 588Q351 550 337 549"
      />
      <Path
        onPress={shoulder}
        fill="#2B5D74"
        d="M290 239C262 247 230 280 245 342C256 318 273 311 296 269Q306 250 290 239M519 230Q465 243 471 262C493 331 533 309 576 357C590 280 565 243 519 230"
      />
      <Path
        onPress={lats}
        fill="url(#lats)"
        d="M271 312C298 293 299 261 314 268C325 274 304 314 369 419Q364 476 340 508C323 437 282 419 271 312M386 417C420 330 414 250 450 268Q456 268 495 313C512 349 499 363 511 412C491 459 469 469 453 510Q402 461 386 417"
      />
      <Path
        d="M289 240Q230 267 244 339M521 231Q599 249 576 355"
        stroke="#44ACDB"
        strokeWidth={5}
        fill="none"
      />
      <Path
        d="M491 241Q551 251 563 342M272 313Q285 316 318 358Q328 330 311 280M278 354Q296 373 325 358M317 304Q319 347 368 417M386 417Q408 357 423 299M412 357Q468 376 501 348M417 325Q420 350 431 359Q469 318 494 314"
        stroke="#397691"
        strokeWidth={3.5}
        fill="none"
      />
      <Path d="M526 266L584 188H607M317 396L247 455H200" stroke="#878793" fill="none" strokeWidth={2} />
      <Circle cx={526} cy={266} r={7} fill={accent} onPress={shoulder} />
      <Circle cx={317} cy={396} r={7} fill={accent} onPress={lats} />
      {['SHOULDERS', '(DELTOIDS) • FOCUS', 'AREA', 'UPPER BACK &', 'LATS • PRIMARY', 'TARGET'].map(
        (t, i) => (
          <Glyph
            key={t}
            x={i < 3 ? 620 : 185}
            y={(i < 3 ? 167 : 433) + (i % 3) * 29}
            fill={i % 3 === 2 ? gray : '#EBEBEF'}
            fontSize={22}
            fontFamily={body}
            textAnchor={i < 3 ? 'start' : 'end'}
            onPress={i < 3 ? shoulder : lats}
          >
            {t}
          </Glyph>
        ),
      )}
    </Svg>
  )
}
