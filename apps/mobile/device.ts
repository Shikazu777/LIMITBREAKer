import { Platform } from 'react-native'
import * as Secure from 'expo-secure-store'
import * as Crypto from 'expo-crypto'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import type { State } from './client'
import { allowed, schedule } from '../../packages/reminders'
export { hours } from '../../packages/quests'
const web = Platform.OS === 'web'
export async function token(value?: string) {
  if (value === undefined) return web ? sessionStorage.getItem('lb') : Secure.getItemAsync('lb')
  if (web) {
    if (value) sessionStorage.setItem('lb', value)
    else sessionStorage.removeItem('lb')
  } else if (value) await Secure.setItemAsync('lb', value)
  else {
    await clearReminders().catch(() => {})
    await Secure.deleteItemAsync('lb')
    await Secure.deleteItemAsync('key')
    for (const k of ['state', 'pending', 'conflicts', 'photos', 'mealPhoto']) {
      const f = new File(Paths.document, k)
      if (f.exists) f.delete()
    }
    await clearReminders()
  }
}
export async function vault(name: string, data?: unknown) {
  if (web) return null
  let secret = await Secure.getItemAsync('key')
  if (!secret) {
    secret = await (await Crypto.AESEncryptionKey.generate()).encoded('hex')
    await Secure.setItemAsync('key', secret)
  }
  const key = await Crypto.AESEncryptionKey.import(secret, 'hex'),
    f = new File(Paths.document, name)
  if (data !== undefined) {
    const blob = await Crypto.aesEncryptAsync(new TextEncoder().encode(JSON.stringify(data)), key)
    f.write(await blob.combined())
  } else if (f.exists) {
    const blob = Crypto.AESSealedData.fromCombined(f.bytesSync())
    return JSON.parse(new TextDecoder().decode(await Crypto.aesDecryptAsync(blob, key)))
  }
}
// Exercise the actual SecureStore → AES → document storage path without touching player data.
export async function checkDeviceCache() {
  const marker = Crypto.randomUUID(),
    name = 'cache-probe'
  const file = new File(Paths.document, name)
  try {
    await vault(name, { marker })
    const value = await vault(name)
    if (value?.marker !== marker) throw Error('Device cache readback failed.')
  } finally {
    if (file.exists) file.delete()
  }
}
export async function share(data: unknown) {
  const text = JSON.stringify(data, null, 2)
  if (web) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = 'limitbreak.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  } else {
    const f = new File(Paths.cache, 'limitbreak.json')
    f.write(text)
    try {
      await Sharing.shareAsync(f.uri)
    } finally {
      f.delete()
    }
  }
}
export async function clearReminders() {
  if (web) return
  await Secure.deleteItemAsync('reminders')
  await (await import('expo-notifications')).cancelAllScheduledNotificationsAsync()
}
export async function refreshReminders(s: State) {
  if (!web && (await Secure.getItemAsync('reminders'))) await reminders(s, false, true)
}
export async function reminders(s: State, snooze = false, refresh = false) {
  const p = s.p.profile
  if (web) throw Error('Local notifications require the native app.')
  const N = await import('expo-notifications')
  if (Platform.OS === 'android')
    await N.setNotificationChannelAsync('quests', {
      name: 'Quest reminders',
      importance: N.AndroidImportance.DEFAULT,
    })
  if (!(await (refresh ? N.getPermissionsAsync() : N.requestPermissionsAsync())).granted) {
    await clearReminders()
    throw Error('Enable notifications in device settings.')
  }
  const now = Date.now()
  const entries = snooze
    ? [{ at: now + 900000, body: 'Review your updated plan.' }]
    : schedule(
        p,
        s.day,
        now,
        s.challenge.eligible,
        !!(s.plan.rest || s.day.review === 'Tired' || s.day.sessions.some((x) => x.effort === 'Hard')),
      )
  if (snooze && !allowed(p, entries[0].at)) throw Error('That falls in quiet hours.')
  if (!snooze) {
    await Secure.setItemAsync('reminders', 'yes')
    for (const item of await N.getAllScheduledNotificationsAsync())
      if (item.identifier.startsWith('quest-')) await N.cancelScheduledNotificationAsync(item.identifier)
  }
  if (!s.active) return
  for (const { at, body } of entries)
    await N.scheduleNotificationAsync({
      identifier: snooze ? 'snooze' : 'quest-' + at,
      content: { title: 'LIMITBREAK', body, data: { route: 'Quests' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: 'quests' },
    })
}
