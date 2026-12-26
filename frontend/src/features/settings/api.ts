import { commands, siteList, settingsResult } from './schema'
import { decode, request, ApiError } from '@/shared/api/client'
export const zones = ['美东时间', '北京时间', '巴西时间', '越南时间'] as const
export async function loadSites(signal: AbortSignal) {
  const data = await request(commands.sites, {}, signal)
  return decode(siteList, data)
}
export async function updateSite(siteId: string, disabled: boolean) {
  await request(commands.updateSite, { siteId, disabled })
}
export async function systemSettings(siteId: string, signal: AbortSignal) {
  const result = decode(settingsResult, await request(commands.settings, { siteId }, signal))
  if (result.siteId !== siteId) throw new ApiError('站台资料不符，请重新读取')
  return result
}
export async function updateSettings(siteId: string, zone: '1' | '2' | '3' | '4', key: string) {
  await request(commands.updateSettings, { siteId, timeZone: zone, ...(key ? { robotKey: key } : {}) })
}
