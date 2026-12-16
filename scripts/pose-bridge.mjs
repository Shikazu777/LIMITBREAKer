// react-native-mediapipe 0.6.0 omits Android normalized landmark visibility.
// Mirror the iOS bridge. Fail closed when the pinned bridge changes.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const file =
  'node_modules/react-native-mediapipe/android/src/main/java/com/reactnativemediapipe/shared/ConvertHelpers.kt'
if (existsSync(file)) {
  const src = readFileSync(file, 'utf8')
  const marker = 'map.putDouble("z", landmark.z().toDouble())'
  const visibility = 'landmark.visibility().ifPresent { map.putDouble("visibility", it.toDouble()) }'
  if (!src.includes(marker)) throw new Error('Review new Android pose bridge before use')
  if (!src.includes(visibility)) writeFileSync(file, src.replace(marker, marker + '\n  ' + visibility))
}
