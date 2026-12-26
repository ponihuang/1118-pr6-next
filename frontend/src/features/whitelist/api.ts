import { decode, request } from '@/shared/api/client'
import { commands, ipRows, state, type IpRow } from './schema'
export async function list(deleted: boolean, filter: '0' | '1' | '2', signal: AbortSignal) {
  return decode(
    ipRows,
    await request(commands.list, { open: deleted ? '2' : filter, type: deleted ? '1' : '0' }, signal),
  )
}
export async function switchState(signal: AbortSignal) {
  return decode(state, await request(commands.switchState, {}, signal))
}
export async function setEnabled(on: boolean) {
  await request(commands.setEnabled, { stat: on ? '1' : '0' })
}
export async function toggleIp(row: IpRow) {
  await request(commands.edit, { ip: row.ip_address, id: row.id, open: row.open ? '0' : '1' })
}
export async function addIp(ip: string) {
  await request(commands.create, { ip })
}
export async function removeIps(rows: IpRow[]) {
  await request(commands.remove, { list: rows.map((row) => row.id) })
}
