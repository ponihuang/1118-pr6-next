import type { z } from 'zod'
import type { Fields } from '@/shared/api/command'
import { ApiError } from '@/shared/api/client'
import type { accountRow, commands } from './schema'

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

export function newFields(input: CreateAccount): Fields<typeof commands.create> {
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

export function editFields(input: EditAccount): Fields<typeof commands.edit> {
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
