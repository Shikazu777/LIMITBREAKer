export const exercises = ['Squat', 'Push-up', 'Plank'] as const
export type Exercise = (typeof exercises)[number]
export type Point = { x: number; y: number; visibility?: number }
export type Sample = [time: number, angle: number, alignment: number, quality: number]
export type WorldPoint = { x: number; y: number; z: number }

// World landmarks use metres. Rotate their axes with the preview, without applying
// its pixel scale, aspect ratio, cropping or translation to the 3D skeleton.
export function orientWorld(world: WorldPoint[], project: (p: Point) => Point) {
  const origin = project({ x: 0, y: 0 })
  function axis(p: Point) {
    const end = project(p)
    const x = end.x - origin.x,
      y = end.y - origin.y
    const length = Math.hypot(x, y)
    return { x: x / length, y: y / length }
  }
  const u = axis({ x: 1, y: 0 }),
    v = axis({ x: 0, y: 1 })
  return world.map(({ x, y, z }) => ({ x: x * u.x + y * v.x, y: x * u.y + y * v.y, z }))
}
function angle(a: WorldPoint, b: WorldPoint, c: WorldPoint) {
  const x = a.x - b.x,
    y = a.y - b.y,
    z = a.z - b.z
  const u = c.x - b.x,
    v = c.y - b.y,
    w = c.z - b.z
  const magnitude = Math.hypot(x, y, z) * Math.hypot(u, v, w)
  if (magnitude < 1e-6) return NaN
  const cosine = (x * u + y * v + z * w) / magnitude
  return Math.round((Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI)
}
const required = {
  Squat: [11, 23, 25, 27],
  Plank: [11, 23, 27, 13],
  'Push-up': [11, 23, 27, 13, 15],
}
export function measure(
  points: Point[],
  exercise: Exercise,
  t: number,
  aspect: number,
  world?: WorldPoint[],
): Sample {
  return measurePose(points, exercise, t, aspect, world).sample
}
export function measurePose(
  points: Point[],
  exercise: Exercise,
  t: number,
  aspect: number,
  world?: WorldPoint[],
) {
  const missing: Sample = [t, 0, 0, 0]
  const sides = [0, 1].map((side): Sample => {
    const keys = required[exercise].map((i) => i + side)
    // Android exposes confidence on image landmarks only. Never infer visibility from depth.
    const q = Math.min(
      ...keys.map((i) => {
        const p = points[i]
        return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? (p.visibility ?? 0) : 0
      }),
    )
    if (!Number.isFinite(q) || q <= 0 || q > 1) return missing
    const joints = keys.map((i) =>
      world?.length ? world[i] : { x: points[i].x * aspect, y: points[i].y, z: 0 },
    )
    if (joints.some((p) => !p || ![p.x, p.y, p.z].every(Number.isFinite))) return missing
    const [shoulder, hip, leg, limb, wrist] = joints
    const squat = exercise === 'Squat'
    const ankle = squat ? limb : leg
    // Yaw changes x and z together. Use the whole ground plane for floor exercises.
    const span = Math.hypot(ankle.x - shoulder.x, ankle.z - shoulder.z)
    const rise = ankle.y - shoulder.y
    if (squat ? leg.y <= shoulder.y || (world?.length && rise <= span) : span <= Math.abs(rise))
      return missing
    if (world?.length && !squat && (wrist ?? limb).y <= shoulder.y) return missing
    const alignment = squat ? 180 : angle(shoulder, hip, ankle)
    const bend = squat ? angle(hip, leg, ankle) : wrist ? angle(shoulder, limb, wrist) : alignment
    if (!Number.isFinite(bend + alignment)) return missing
    return [t, bend, alignment, Math.round(q * 100)]
  })
  const side = sides[0][3] >= sides[1][3] ? 0 : 1
  const joint = exercise === 'Squat' ? 25 : exercise === 'Push-up' ? 13 : 23
  return { sample: sides[side], side, joint: joint + side }
}
export class Counter {
  exercise: Exercise
  count = 0
  invalid = 0
  good = 0
  frames = 0
  hold = 0
  last = -1
  filtered = 0
  phase: 'align' | 'up' | 'down' | 'partial' = 'align'
  since = 0
  hint = 'Show your full body'
  constructor(exercise: Exercise) {
    this.exercise = exercise
  }
  feed([t, a, line, q]: Sample) {
    if (t <= this.last) return
    const gap = t - this.last
    this.last = t
    this.frames++
    if (gap > 650 || q < 65 || line < 150) {
      this.phase = 'align'
      this.filtered = 0
      this.since = t
      this.hint = q < 65 ? 'Step into view' : 'Reset your position'
      if (q < 65 || line < 150) return
    }
    this.good++
    this.filtered = this.filtered ? this.filtered * 0.25 + a * 0.75 : a
    const high = this.filtered >= 155
    if (this.phase === 'align') {
      if (!high) {
        this.since = t
        this.hint = this.exercise === 'Squat' ? 'Stand tall' : 'Start in a straight line'
        return
      }
      if (t - this.since < 3000) {
        this.hint = 'Hold steady · ' + Math.ceil((3000 - t + this.since) / 1000)
        return
      }
      this.phase = 'up'
      this.hint = 'Ready'
      return
    }
    if (this.exercise === 'Plank') {
      this.hold += gap
      this.count = Math.floor(this.hold / 1000)
      this.hint = 'Keep breathing'
      return
    }
    if (this.phase === 'up' && this.filtered < 138) {
      this.phase = 'partial'
      this.since = t
    }
    if (this.phase === 'partial' && this.filtered <= 108) this.phase = 'down'
    if (high && this.phase !== 'up') {
      if (this.phase === 'down' && t - this.since >= 350) {
        this.count++
        this.hint = 'Rep counted'
      } else {
        this.invalid++
        this.hint = 'Partial or fast rep'
      }
      this.phase = 'up'
    }
  }
}
