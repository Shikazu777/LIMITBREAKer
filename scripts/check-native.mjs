// Run after Expo prebuild on both platforms. This checks generated project files only.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = (path) => readFileSync(new URL('../apps/mobile/' + path, import.meta.url))
const android = read('android/app/src/main/AndroidManifest.xml').toString()
assert.match(android, /android.permission.CAMERA/)
assert.match(android, /android:screenOrientation="portrait"/)
assert.ok(read('android/app/src/main/assets/pose.task').equals(read('public/pose.task')))
const ios = read('ios/LIMITBREAK/Info.plist').toString()
assert.match(ios, /NSCameraUsageDescription/)
assert.match(ios, /UIInterfaceOrientationPortrait</)
const project = read('ios/LIMITBREAK.xcodeproj/project.pbxproj').toString()
assert.ok(project.includes('../public/pose.task'))
assert.match(project, /isa = PBXResourcesBuildPhase;[^}]*pose\.task in Resources/)
console.log('Camera permissions, portrait declarations and MediaPipe asset references passed')

assert.match(android, /android.permission.ACCESS_FINE_LOCATION/)
assert.match(android, /android.permission.ACTIVITY_RECOGNITION/)
assert.doesNotMatch(android, /android.permission.ACCESS_BACKGROUND_LOCATION/)
assert.match(ios, /NSLocationWhenInUseUsageDescription/)
assert.match(ios, /NSMotionUsageDescription/)
console.log('Foreground location and motion declarations passed')
