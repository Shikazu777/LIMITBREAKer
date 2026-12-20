// Compute live estimates and server totals with the same interval filter.
// GPS coordinates and sensor handles stay in the native provider.
export function intervalAccepted(sample: number[]) {
  const [, dt, m, count, accuracy] = sample
  const sec = dt / 1000
  return (
    sec >= 3 &&
    sec <= 30 &&
    m >= 2 &&
    accuracy <= 20 &&
    accuracy > 0 &&
    m / sec <= 2.4 &&
    count / sec >= 0.5 &&
    count / sec <= 3 &&
    m / count >= 0.25 &&
    m / count <= 1.35
  )
}
