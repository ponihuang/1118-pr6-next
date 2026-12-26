import { z } from 'zod'
import { command, id, nonEmpty } from '@/shared/api/command'

export const timeZone = z.enum(['1', '2', '3', '4'])
export const commands = {
  sites: command('listSites', {}),
  updateSite: command('updateFrontend', { siteId: id, disabled: z.boolean() }),
  settings: command('getSiteSettings', { siteId: id }),
  updateSettings: command('updateSiteSettings', { siteId: id, timeZone, robotKey: nonEmpty.optional() }),
}
const site = z.object({ siteId: id, disabled: z.boolean(), name: z.string() })
export const siteList = z
  .array(site)
  .min(1)
  .refine((rows) => new Set(rows.map((row) => row.siteId)).size === rows.length)
export const settingsResult = z.strictObject({
  siteId: id,
  disabled: z.boolean(),
  timeZone,
  timeZoneLocked: z.boolean(),
  robotKeyConfigured: z.boolean(),
})
