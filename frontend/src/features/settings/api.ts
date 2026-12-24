import { z } from 'zod'
import { decode, request } from '@/shared/api/client'
export const zones = ['美东时间', '北京时间', '巴西时间', '越南时间'] as const
const flag = z.union([z.literal(0), z.literal(1), z.enum(['0', '1'])]).transform(String)
const site = z.object({ is_disable: flag, name: z.string().nullish() })
export async function loadSites(signal: AbortSignal) {
  const data = await request({ app: 'paramsetup', func: 'bkdReadParamList' }, signal)
  return decode(z.array(site).min(1), data)
}
export async function updateSite(value: string) {
  await request({ app: 'paramsetup', func: 'bkdUpdateParamList', req_disable: value })
}
export async function systemSettings(signal: AbortSignal) {
  const result = await request({ app: 'sitesetting', func: 'read' }, signal)
  const { time_zone, edit_date } = decode(
    z.object({
      time_zone: z.union([z.string(), z.number()]).nullish(),
      edit_date: z.string().nullish(),
    }),
    result,
  )
  return {
    zone: String(time_zone ?? ''),
    locked: edit_date !== '',
  }
}
export async function updateSettings(zone: string, key: string) {
  await request({ app: 'sitesetting', func: 'edit', time_zone: zone, ...(key ? { robotkey: key } : {}) })
}
