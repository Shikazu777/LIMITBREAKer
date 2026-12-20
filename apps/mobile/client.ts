import type { Companion } from '../../packages/characters'
import { Platform } from 'react-native'
import { randomUUID } from 'expo-crypto'
import { token, vault } from './device'
import type { State as ServerState, Body } from '../../services/api/game'
export type State = ServerState & { demo: boolean; companion: Companion }
export type Props = {
  s: State
  onCapture?: (live: boolean) => void
  go: (route: string) => void
  save: (action: string, data?: Body, next?: string) => Promise<boolean>
  run: (f: () => Promise<void>) => void
}
const base =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === 'web'
    ? ''
    : Platform.OS === 'android'
      ? 'http://10.0.2.2:3000'
      : 'http://localhost:3000')
export class Offline extends Error {}
export async function api(action: string, data: Body = {}) {
  const key = await token()
  const signal = new AbortController(),
    timeout = setTimeout(() => signal.abort(), action === 'scan' ? 30000 : 12000)
  let response: Response
  try {
    response = await fetch(base + '/api/' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (key ?? '') },
      body: JSON.stringify(data),
      signal: signal.signal,
    })
  } catch {
    throw new Offline('Offline. Check the API connection.')
  } finally {
    clearTimeout(timeout)
  }
  if (response.status === 401) await token('')
  const result = await response.json()
  if (result.error) throw Error(result.error)
  return result
}
export async function update(action: string, data: Body, day?: number) {
  const body = { day, request: randomUUID(), ...data }
  try {
    const state = await api(action, body)
    if (state.p) await vault('state', state)
    else if (state.onboard) await vault('state', null)
    return state
  } catch (e) {
    if (
      e instanceof Offline &&
      Platform.OS !== 'web' &&
      ['meal', 'water', 'quest', 'rest', 'finish', 'plate', 'verifyWalk'].includes(action)
    ) {
      const pending = (await vault('pending')) ?? []
      pending.push({ action, body })
      await vault('pending', pending)
      throw Error('Saved on device. Sync from Profile when online. No rewards until accepted.')
    }
    throw e
  }
}
export async function sync() {
  const pending = (await vault('pending')) ?? []
  while (pending.length) {
    const { action, body } = pending[0]
    try {
      await api(action, body)
    } catch (e) {
      if (e instanceof Offline) throw e
      if (!(await token())) throw e
      // Preserve conflicts separately so one expired ticket cannot block future sync.
      const rejected = (await vault('conflicts')) ?? []
      rejected.push({ action, body, reason: (e as Error).message })
      await vault('conflicts', rejected)
    }
    pending.shift()
    await vault('pending', pending)
  }
}
