import { z } from 'zod'
import { command, nonEmpty } from '@/shared/api/command'

export const timeZone = z.enum(['1', '2', '3', '4'])
export const commands = {
  sites: command('listSites', {}),
  updateSite: command('updateFrontend', { disabled: z.boolean() }),
  settings: command('getSiteSettings', {}),
  updateSettings: command('updateSiteSettings', { timeZone, robotKey: nonEmpty.optional() }),
}
const site = z.object({ disabled: z.boolean(), name: z.string() }).transform(({ disabled, name }) => ({
  name,
  is_disable: disabled ? '1' : '0',
}))
export const siteList = z.array(site).min(1)
export const settingsResult = z.object({ timeZone, timeZoneLocked: z.boolean() })
