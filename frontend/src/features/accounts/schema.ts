import { z } from 'zod'
import { identifier } from '@/shared/api/page'
import { command, nonEmpty, bit, pageFields } from '@/shared/api/command'

export const commands = {
  list: command('admin', 'pageList', pageFields),
  create: command('admin', 'new', {
    username: nonEmpty,
    pasw: nonEmpty,
    name: nonEmpty,
    level: z.enum(['0', '99']),
    is_robot: bit,
    is_enable_supw: z.literal('0'),
    supw_admin: z.literal('0'),
  }),
  edit: command('admin', 'edit', {
    id: nonEmpty,
    name: nonEmpty,
    is_robot: bit,
    is_disable: bit,
    otp_disable: bit,
  }),
  remove: command('admin', 'del', { id: nonEmpty }),
}
export const qrRow = z.object({ id: identifier, username: z.string(), qrcode: z.unknown().optional() })

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value || '-')
const flag = z.unknown().transform((value) => {
  if (value === 0 || value === '0') return false
  if (value === 1 || value === '1') return true
  return null
})
const enabled = flag.transform((value) => (value === null ? null : !value))

// 清單不保留 QR 碼，也不把後端新增的欄位直接帶入編輯表單。
export const accountRow = z
  .object({
    id: identifier,
    username: z.string().min(1),
    name: z.string().nullish(),
    level: identifier,
    last_ip: optionalText,
    last_date: optionalText,
    edit_date: optionalText,
    is_disable: enabled,
    otp_disable: enabled,
    is_robot: flag,
  })
  .transform((row) => ({
    id: row.id,
    username: row.username,
    name: row.name ?? '',
    level: row.level,
    lastIP: row.last_ip,
    lastLogin: row.last_date,
    updated: row.edit_date,
    active: row.is_disable,
    otp: row.otp_disable,
    robot: row.is_robot,
  }))
