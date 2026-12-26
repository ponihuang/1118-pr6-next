import { commands, siteList, settingsResult } from './schema'
import { decode, request } from '@/shared/api/client'
export const zones = ['美东时间', '北京时间', '巴西时间', '越南时间'] as const
export async function loadSites(signal: AbortSignal) {
  const data = await request(commands.sites, {}, signal)
  return decode(siteList, data)
}
export async function updateSite(value: '0' | '1') {
  await request(commands.updateSite, { disabled: value === '1' })
}
export async function systemSettings(signal: AbortSignal) {
  const result = await request(commands.settings, {}, signal)
  const { timeZone, timeZoneLocked } = decode(settingsResult, result)
  return {
    zone: timeZone,
    locked: timeZoneLocked,
  }
}
export async function updateSettings(zone: '1' | '2' | '3' | '4', key: string) {
  await request(commands.updateSettings, { timeZone: zone, ...(key ? { robotKey: key } : {}) })
}
