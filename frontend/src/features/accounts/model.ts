import { z } from 'zod'
import { identifier } from '@/shared/api/page'
import { ApiError } from '@/shared/api/client'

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

export type Account = z.infer<typeof accountRow>
export type CreateAccount = {
  username: string
  password: string
  name: string
  level: '0' | '99'
  robot: boolean
}
export type EditAccount = { id: string; name: string; active: boolean; otp: boolean; robot: boolean }
const bit = (value: boolean) => (value ? '1' : '0')

export function newFields(input: CreateAccount) {
  return {
    username: input.username.trim(),
    pasw: input.password,
    name: input.name.trim(),
    level: input.level,
    is_robot: bit(input.robot),
    is_enable_supw: '0',
    supw_admin: '0',
  }
}

export function editFields(input: EditAccount) {
  return {
    id: input.id,
    name: input.name.trim(),
    is_robot: bit(input.robot),
    is_disable: bit(!input.active),
    otp_disable: bit(!input.otp),
  }
}

export function canEdit(account: Account) {
  return account.active !== null && account.otp !== null && account.robot !== null
}

export function ownQrSource(source: unknown, origin: string) {
  if (typeof source === 'string' && source.trim()) {
    if (/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(source)) return source
    if (URL.canParse(source, origin)) {
      const url = new URL(source, origin)
      if (
        url.origin === origin &&
        ['http:', 'https:'].includes(url.protocol) &&
        !url.username &&
        !url.password
      )
        return url.href
    }
  }
  throw new ApiError('暂无可用的绑定二维码')
}
