import { decode, request, writeCookie } from '@/shared/api/client'
import { nonEmpty } from '@/shared/api/command'
import { commands, signInResult, report } from './schema'

export async function sourceIp(signal: AbortSignal) {
  return decode(nonEmpty, await request(commands.ip, {}, signal))
}
export async function signIn(username: string, password: string, otp: string, ip: string) {
  const data = decode(
    signInResult,
    await request(commands.login, { username, pasw: password, secret: otp }),
  )
  const forced = !!data.change_password && data.change_password !== 'pass'
  writeCookie('token', data.token)
  writeCookie('level', data.level)
  writeCookie('username', username)
  writeCookie('userip', ip)
  writeCookie('pr6_password_change', forced ? 'required' : null)
  return forced
}
export async function changePassword(current: string, next: string) {
  await request(commands.password, { pasw: current, new_pasw: next })
  writeCookie('pr6_password_change', null)
}
export async function changeSuperPassword(current: string, previous: string, next: string) {
  await request(commands.superPassword, { pasw: current, supw: previous, new_supw: next })
}
export async function dashboard(signal: AbortSignal) {
  const data = await request(commands.dashboard, {}, signal)
  return decode(report, data).major_error?.trim() ?? ''
}
