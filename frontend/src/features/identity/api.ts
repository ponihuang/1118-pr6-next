import { decode, request } from '@/shared/api/client'
import { commands, signInResult, report, source } from './schema'

export async function sourceIp(signal: AbortSignal) {
  return decode(source, await request(commands.ip, {}, signal)).ip
}
export async function signIn(username: string, password: string, otp: string) {
  const data = await request(commands.login, { username, password, otp })
  return decode(signInResult, data).mustChangePassword
}
export async function changePassword(currentPassword: string, newPassword: string) {
  await request(commands.password, { currentPassword, newPassword })
}
export async function changeSuperPassword(
  password: string,
  currentSuperPassword: string,
  newSuperPassword: string,
) {
  await request(commands.superPassword, { password, currentSuperPassword, newSuperPassword })
}
export async function dashboard(signal: AbortSignal) {
  const data = await request(commands.dashboard, {}, signal)
  return decode(report, data).majorError?.trim() ?? ''
}
