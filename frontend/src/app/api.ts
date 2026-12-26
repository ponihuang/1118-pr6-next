import { decode, request } from '@/shared/api/client'
import { activeSystem, accessByPath } from './navigation'
import { commands, serverTimeSchema, systemsSchema } from './schema'

export function checkSession(signal: AbortSignal) {
  return request(commands.connect, {}, signal)
}

export function endSession() {
  return request(commands.logout, {})
}

export async function getServerTime(signal: AbortSignal) {
  return decode(serverTimeSchema, await request(commands.time, {}, signal))
}

export async function getNavigation(signal: AbortSignal) {
  const data = await request(commands.systems, {}, signal)
  const systems = decode(systemsSchema, data)
  const current = activeSystem(systems, import.meta.env.VITE_SYSTEM_UUID)
  const menu = await request(commands.navigation, { uuid: current.uuid, name: current.name }, signal)
  return { systems, access: accessByPath(menu) }
}
