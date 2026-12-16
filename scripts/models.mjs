import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const dir = 'apps/mobile/public',
  path = dir + '/pose.task'
mkdirSync(dir, { recursive: true })
if (!existsSync(path))
  execFileSync('curl', [
    '-fsSL',
    'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
    '-o',
    path,
  ])
if (
  createHash('sha256').update(readFileSync(path)).digest('hex') !==
  '59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a'
)
  throw Error('Pose model digest mismatch')
cpSync('node_modules/@mediapipe/tasks-vision/wasm', dir + '/wasm', { recursive: true })
