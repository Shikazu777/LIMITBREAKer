export const exercises = ['Squat', 'Push-up', 'Plank'] as const
export type Exercise = (typeof exercises)[number]
export type Point = { x: number; y: number; visibility?: number }
export type Sample = [time: number, angle: number, alignment: number, quality: number]
function angle(a: Point, b: Point, c: Point) {
  const x = Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x)
  return Math.round((Math.acos(Math.cos(x)) * 180) / Math.PI)
}
// Convert normalized coordinates to isotropic coordinates before measuring.
export function measure(points: Point[], exercise: Exercise, t: number, aspect: number): Sample {
  return measurePose(points, exercise, t, aspect).sample
}
export function measurePose(points: Point[], exercise: Exercise, t: number, aspect: number) {
  const sides = [0, 1].map((side) => {
    const keys =
      exercise === 'Squat'
        ? [11, 23, 25, 27]
        : exercise === 'Plank'
          ? [11, 23, 27, 13]
          : [11, 23, 27, 13, 15]
    const joints = keys.map((i) => points[i + side])
    const q = Math.min(...joints.map((p) => p?.visibility ?? 0))
    if (!q) return [t, 0, 0, 0] as Sample
    const [s, h, a, e, w] = joints.map((p) => ({ ...p, x: p.x * aspect }))
    const upright = exercise === 'Squat' ? a.y > s.y : Math.abs(a.x - s.x) > Math.abs(a.y - s.y)
    return [
      t,
      exercise === 'Squat' ? angle(h, a, e) : w ? angle(s, e, w) : angle(s, h, a),
      exercise === 'Squat' ? 180 : angle(s, h, a),
      upright ? Math.round(q * 100) : 0,
    ] as Sample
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
