import { z } from 'zod'
import { command, id, nonEmpty, pageFields } from '@/shared/api/command'

const actions = z.enum(['1', '2', '3'])
export const commands = {
  loginLog: command('listLoginLogs', pageFields),
  status: command('listRobots', {}),
  operations: command('listOperationLogs', {
    ...pageFields,
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    username: nonEmpty.optional(),
    ip: nonEmpty.optional(),
    menuId: id.optional(),
    action: actions.optional(),
  }),
}
const optional = z.string().nullish()
export const loginRow = z.object({ username: z.string(), ip: optional, createdAt: z.string() })
export const robotList = z.array(
  z
    .object({
      username: z.string(),
      name: optional,
      online: z.boolean(),
    })
    .transform(({ online, ...other }) => ({ ...other, status: online ? '1' : '0' })),
)

const change = z
  .object({ label: z.string(), before: optional, after: optional, kind: optional })
  .transform((item) => {
    const hidden = /密码|密碼|密[钥鑰]|验证码|驗證碼|password|pasw|secret|token|robotkey|qrcode/i.test(
      item.label,
    )
    return hidden ? { ...item, before: '******', after: '******' } : item
  })
export const operationRow = z.object({
  id,
  createdAt: z.string(),
  username: z.string(),
  ip: optional,
  menu: z.string(),
  action: actions,
  changes: z.array(change),
})
