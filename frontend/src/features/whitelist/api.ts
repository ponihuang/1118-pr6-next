import { decode, request } from '@/shared/api/client'
import { commands, ipRows, state, type IpRow } from './schema'
export async function list(deleted: boolean, filter: '0' | '1' | '2', signal: AbortSignal) {
  return decode(
    ipRows,
    await request(
      commands.list,
      { deleted, ...(!deleted && filter !== '2' ? { enabled: filter === '1' } : {}) },
      signal,
    ),
  )
}
export async function switchState(signal: AbortSignal) {
  return decode(state, await request(commands.switchState, {}, signal))
}
export async function setEnabled(on: boolean) {
  await request(commands.setEnabled, { enabled: on })
}
export async function toggleIp(row: IpRow) {
  await request(commands.edit, { id: row.id, enabled: !row.enabled })
}
export async function addIp(ip: string) {
  await request(commands.create, { ip })
}
export async function removeIps(rows: IpRow[]) {
  await request(commands.remove, { ids: rows.map((row) => row.id) })
}
