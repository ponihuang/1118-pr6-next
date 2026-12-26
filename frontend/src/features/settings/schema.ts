import { z } from 'zod'
import { command, bit, nonEmpty } from '@/shared/api/command'

export const timeZone = z.enum(['1', '2', '3', '4'])
export const commands = {
  sites: command('paramsetup', 'bkdReadParamList', {}),
  updateSite: command('paramsetup', 'bkdUpdateParamList', { req_disable: bit }),
  settings: command('sitesetting', 'read', {}),
  updateSettings: command('sitesetting', 'edit', { time_zone: timeZone, robotkey: nonEmpty.optional() }),
}
const flag = z.union([z.literal(0), z.literal(1), z.enum(['0', '1'])]).transform(String)
const site = z.object({ is_disable: flag, name: z.string().nullish() })
export const siteList = z.array(site).min(1)
export const settingsResult = z.object({
  time_zone: z.union([z.string(), z.number()]).nullish(),
  edit_date: z.string().nullish(),
})
