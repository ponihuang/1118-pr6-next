import { z } from 'zod'
import { command, id, nonEmpty } from '@/shared/api/command'

export const commands = {
  ip: command('getSourceIp', {}),
  login: command('login', { username: nonEmpty, password: nonEmpty, otp: z.string() }),
  password: command('changePassword', { currentPassword: nonEmpty, newPassword: nonEmpty }),
  superPassword: command('changeSuperPassword', {
    password: nonEmpty,
    currentSuperPassword: nonEmpty,
    newSuperPassword: nonEmpty,
  }),
  dashboard: command('getDashboard', {}),
}
export const source = z.object({ ip: nonEmpty })
export const signInResult = z.object({ username: nonEmpty, level: id, mustChangePassword: z.boolean() })
export const report = z.object({ majorError: z.string().nullish() })
