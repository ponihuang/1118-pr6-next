import { z } from 'zod'
import { decode, request } from '@/shared/api/client'
import { identifier } from '@/shared/api/page'

const state = z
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
export function validIp(value: string) {
  return z.union([z.ipv4(), z.ipv6()]).safeParse(value).success
}
const app = 'ipset'
export async function list(deleted: boolean, filter: string, signal: AbortSignal) {
  return decode(
    z.array(record),
    await request(
      { app, func: 'list', open: deleted ? '2' : filter, type: deleted ? '1' : '0' },
      signal,
    ),
  )
}
export async function switchState(signal: AbortSignal) {
  return decode(state, await request({ app, func: 'switchstat' }, signal))
}
export async function setEnabled(on: boolean) {
  await request({ app, func: 'switch', stat: on ? '1' : '0' })
}
export async function toggleIp(row: IpRow) {
  await request({ app, func: 'edit', ip: row.ip_address, id: row.id, open: row.open ? '0' : '1' })
}
export async function addIp(ip: string) {
  await request({ app, func: 'create', ip })
}
export async function removeIps(rows: IpRow[]) {
  await request({ app, func: 'multidel', list: rows.map((row) => row.id) })
}
