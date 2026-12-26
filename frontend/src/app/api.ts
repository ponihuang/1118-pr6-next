import { decode, request } from '@/shared/api/client'
import { activeSystem, accessByPath } from './navigation'
import { commands, sessionSchema, serverTimeSchema, systemsSchema } from './schema'

export async function checkSession(signal: AbortSignal) {
  return decode(sessionSchema, await request(commands.session, {}, signal))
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
  const menu = await request(commands.navigation, { systemId: current.uuid }, signal)
  return { systems, access: accessByPath(menu) }
}
