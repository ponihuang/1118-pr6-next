import { z } from 'zod'
import { command, id } from '@/shared/api/command'

export const ipAddress = z.union([z.ipv4(), z.ipv6()])
export const commands = {
  list: command('listIps', { deleted: z.boolean(), enabled: z.boolean().optional() }),
  switchState: command('getIpStatus', {}),
  setEnabled: command('setIpStatus', { enabled: z.boolean() }),
  edit: command('updateIp', { id, enabled: z.boolean() }),
  create: command('createIp', { ip: ipAddress }),
  remove: command('removeIps', {
    ids: z
      .array(id)
      .min(1)
      .refine((ids) => new Set(ids).size === ids.length),
  }),
}
export const state = z.object({ enabled: z.boolean() }).transform((row) => row.enabled)
const record = z.object({
  id,
  ip: ipAddress,
  createdBy: z.string().nullish(),
  updatedBy: z.string().nullish(),
  enabled: z.boolean(),
})
export type IpRow = z.output<typeof record>
export const ipRows = z.array(record)
