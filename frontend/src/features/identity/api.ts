import { z } from 'zod'
import { decode, request, writeCookie } from '@/shared/api/client'
import { identifier } from '@/shared/api/page'

export async function sourceIp(signal: AbortSignal) {
  return decode(z.string().min(1), await request({ app: 'login', func: 'ip' }, signal))
}
export async function signIn(username: string, password: string, otp: string, ip: string) {
  const data = decode(
    z.object({
      token: z.string().min(1),
      level: identifier,
      change_password: z.string().nullish(),
    }),
    await request({ app: 'login', func: 'login', username, pasw: password, secret: otp }),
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
  await request({ app: 'admin', func: 'pwdEdit', pasw: current, new_pasw: next })
  writeCookie('pr6_password_change', null)
}
export async function changeSuperPassword(current: string, previous: string, next: string) {
  await request({ app: 'admin', func: 'supwEdit', pasw: current, supw: previous, new_supw: next })
}
export async function dashboard(signal: AbortSignal) {
  const data = await request({ app: 'report', func: 'list' }, signal)
  return decode(z.object({ major_error: z.string().nullish() }), data).major_error?.trim() ?? ''
}
