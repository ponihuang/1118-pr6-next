import { z } from 'zod'
import { command, bit, nonEmpty } from '@/shared/api/command'
import { identifier } from '@/shared/api/page'

export const ipAddress = z.union([z.ipv4(), z.ipv6()])
export const commands = {
  list: command('ipset', 'list', { open: z.enum(['0', '1', '2']), type: bit }),
  switchState: command('ipset', 'switchstat', {}),
  setEnabled: command('ipset', 'switch', { stat: bit }),
  edit: command('ipset', 'edit', { ip: nonEmpty, id: nonEmpty, open: bit }),
  create: command('ipset', 'create', { ip: ipAddress }),
  remove: command('ipset', 'multidel', { list: z.array(nonEmpty).min(1) }),
}
export const state = z
  .union([z.enum(['0', '1']), z.literal(0), z.literal(1)])
  .transform((v) => v === '1' || v === 1)
const record = z.object({
  id: identifier,
  ip_address: z.string().min(1),
  create_name: z.string().nullish(),
  edit_name: z.string().nullish(),
  open: state.nullish(),
})
export type IpRow = z.output<typeof record>
export const ipRows = z.array(record)
