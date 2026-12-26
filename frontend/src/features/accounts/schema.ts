import { z } from 'zod'
import { command, nonEmpty, id, pageFields } from '@/shared/api/command'

export const commands = {
  list: command('listAccounts', pageFields),
  create: command('createAccount', {
    username: nonEmpty,
    password: nonEmpty,
    name: nonEmpty,
    level: z.enum(['0', '99']),
    robot: z.boolean(),
  }),
  edit: command('updateAccount', {
    id,
    name: nonEmpty,
    robot: z.boolean(),
    active: z.boolean(),
    otpEnabled: z.boolean(),
  }),
  remove: command('deleteAccount', { id }),
  qr: command('getOwnQr', {}),
}
export const qrResult = z.object({ image: nonEmpty })

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value || '-')
export const accountRow = z
  .object({
    id,
    username: nonEmpty,
    name: z.string(),
    level: id,
    lastIp: optionalText,
    lastLoginAt: optionalText,
    updatedAt: optionalText,
    active: z.boolean(),
    otpEnabled: z.boolean(),
    robot: z.boolean(),
  })
  .transform(({ lastIp, lastLoginAt, updatedAt, otpEnabled, ...row }) => ({
    ...row,
    lastIP: lastIp,
    lastLogin: lastLoginAt,
    updated: updatedAt,
    otp: otpEnabled,
  }))
