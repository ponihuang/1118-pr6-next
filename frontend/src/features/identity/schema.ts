import { z } from 'zod'
import { command, nonEmpty } from '@/shared/api/command'
import { identifier } from '@/shared/api/page'

export const commands = {
  ip: command('login', 'ip', {}),
  login: command('login', 'login', { username: nonEmpty, pasw: nonEmpty, secret: z.string() }),
  password: command('admin', 'pwdEdit', { pasw: nonEmpty, new_pasw: nonEmpty }),
  superPassword: command('admin', 'supwEdit', { pasw: nonEmpty, supw: nonEmpty, new_supw: nonEmpty }),
  dashboard: command('report', 'list', {}),
}

export const signInResult = z.object({
  token: nonEmpty,
  level: identifier,
  change_password: z.string().nullish(),
})
export const report = z.object({ major_error: z.string().nullish() })
