import { Platform } from 'react-native'
import * as Secure from 'expo-secure-store'
import * as Crypto from 'expo-crypto'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { modes, type Profile } from '../../packages/rules'
const web = Platform.OS === 'web'
export async function token(value?: string) {
  if (value === undefined) return web ? sessionStorage.getItem('lb') : Secure.getItemAsync('lb')
  if (web) {
    if (value) sessionStorage.setItem('lb', value)
    else sessionStorage.removeItem('lb')
  } else if (value) await Secure.setItemAsync('lb', value)
  else {
    await Secure.deleteItemAsync('lb')
    await Secure.deleteItemAsync('key')
    for (const k of ['state', 'pending', 'conflicts','photos','mealPhoto']) {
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
  if (!web) await (await import('expo-notifications')).cancelAllScheduledNotificationsAsync()
}
export function hours(p: Profile) {
  const result: number[] = []
  for (let i = p.wake; i < p.sleep; i += [4, 3, 2, 1][modes.indexOf(p.mode)])
    if (i < p.quietStart || i >= p.quietEnd) result.push(i)
  return result
}
export async function reminders(p: Profile, snooze = false) {
  if (web) throw Error('Local notifications require the native app.')
  const N = await import('expo-notifications')
  if (Platform.OS === 'android')
    await N.setNotificationChannelAsync('quests', {
      name: 'Quest reminders',
      importance: N.AndroidImportance.DEFAULT,
    })
  if (!(await N.requestPermissionsAsync()).granted)
    throw Error('Enable notifications in device settings.')
  const content = {
    title: 'LIMITBREAK  //  Daily check-in',
    body: 'Open your quest log or take a recovery break.',
    data: { route: 'Quests' },
  }
  if (snooze) {
    const at = new Date(Date.now() + 900000).getHours()
    if (at < p.wake || at >= p.sleep || (at >= p.quietStart && at < p.quietEnd))
      throw Error('That falls in quiet hours.')
    await N.scheduleNotificationAsync({
      identifier: 'snooze',
      content,
      trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 900, channelId: 'quests' },
    })
  } else {
    if (!hours(p).length) throw Error('No available reminder slots.')
    await clearReminders()
    for (const hour of hours(p))
      await N.scheduleNotificationAsync({
        content,
        trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: 'quests' },
      })
  }
}
