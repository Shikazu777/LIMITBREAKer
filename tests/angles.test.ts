import test from 'node:test'
import assert from 'node:assert/strict'
import { Counter, exercises, measurePose, orientWorld, type Exercise } from '../packages/pose.ts'

// An upright camera revolves around a fixed athlete. At 90° the bend is hidden in depth.
function fixture(ex: Exercise, low: boolean, yaw: number, side: number) {
  const squat = ex === 'Squat'
  const arm = low
    ? [
        [0.3, 0.25],
        [0, 0.5],
      ]
    : [
        [0, 0.3],
        [0, 0.6],
      ]
  const chain = squat
    ? [[0, -0.55], [0, -0.3], [0, 0], [0, 0], low ? [0.4, 0] : [0, 0.4], low ? [0.4, 0.4] : [0, 0.8]]
    : [[0, 0], ...arm, [0.55, 0], [0.95, 0], [1.35, 0]]
  const xyz = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0 }))
  const keys = [11, 13, 15, 23, 25, 27].map((i) => i + side)
  keys.forEach((key, i) => {
    const [x, y] = chain[i]
    xyz[key] = { x: x * Math.cos(yaw), y, z: x * Math.sin(yaw) }
  })
  const image = xyz.map(({ x, y }, i) => ({
    x: 0.5 + x / 4,
    y: 0.5 + y / 4,
    visibility: keys.includes(i) ? 0.96 : 0.1,
  }))
  return { image, xyz }
}

for (const ex of exercises)
  test(ex + ' holds its count around the full camera azimuth on either visible side', () => {
    for (let degrees = 0; degrees < 360; degrees += 15)
      for (const side of [0, 1]) {
        const c = new Counter(ex)
        for (let t = 0; t <= 6000; t += 100) {
          const low = ex !== 'Plank' && ((t >= 3400 && t < 4100) || (t >= 4700 && t < 5400))
          const { image, xyz } = fixture(ex, low, (degrees * Math.PI) / 180, side)
          const result = measurePose(image, ex, t, 9 / 16, xyz)
          assert.equal(result.side, side)
          assert.equal(result.sample[3], 96)
          c.feed(result.sample)
        }
        assert.equal(c.count, ex === 'Plank' ? 3 : 2, degrees + '°')
      }
  })
test('sensor rotation, mirror and preview scaling preserve metric joint measurements', () => {
  const { image, xyz } = fixture('Squat', true, Math.PI / 2, 0)
  const sensor = xyz.map(({ x, y, z }) => ({ x: y, y: x, z }))
  const rotated = orientWorld(sensor, ({ x, y }) => ({ x: 24 + 900 * y, y: 7 + 300 * x }))
  assert.deepEqual(measurePose(image, 'Squat', 100, 1, rotated).sample, [100, 90, 180, 96])
})
test('3D estimation cannot override occlusion, invalid joints, or standing during a floor exercise', () => {
  const { image, xyz } = fixture('Push-up', false, Math.PI / 2, 0)
  const quality = () => measurePose(image, 'Push-up', 100, 1, xyz).sample[3]
  image[13].visibility = 0.12
  assert.equal(quality(), 12)
  image[13].visibility = 1
  xyz[13] = xyz[15]
  assert.equal(quality(), 0)
  xyz[13] = { x: 0, y: 0.3, z: NaN }
  assert.equal(quality(), 0)
  xyz[13] = { x: 0, y: 0.3, z: 0 }
  xyz[27] = { x: 0, y: 1.35, z: 0 }
  assert.equal(quality(), 0)
})
