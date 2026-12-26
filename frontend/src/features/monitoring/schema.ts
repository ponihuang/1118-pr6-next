import { z } from 'zod'
import { command } from '@/shared/api/command'
import { identifier } from '@/shared/api/page'

const timestamp = z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)])
export const commands = {
  loginLog: command('login', 'log', {
    page: z.number().int().positive(),
    rows: z.number().int().positive(),
  }),
  status: command('admin', 'status', {}),
  operations: command('action_log', 'list', {
    list: z.strictObject({
      area_start: timestamp,
      area_end: timestamp,
      create_name: z.string(),
      ip: z.string(),
      menu_id: z.string(),
      action: z.enum(['', '1', '2', '3']),
      authority: z.literal(2),
      limit: z.number().int().positive(),
      offset: z.number().int().nonnegative(),
    }),
  }),
}
const optional = z.string().nullish()
export const loginRow = z.object({
  create_name: z.string(),
  client_ip: optional,
  create_date: z.string(),
  action: optional,
})

const robot = z.object({
  username: z.string(),
  name: optional,
  status: z.union([z.literal(0), z.literal(1), z.enum(['0', '1'])]).transform(String),
})
export const robotList = z.array(robot)
const value = z
  .union([z.string(), z.number(), z.boolean()])
  .nullish()
  .transform((v) => String(v ?? ''))
const remark = z.array(value).transform(([label, before, after, kind]) => {
  const hidden = /密码|密碼|密[钥鑰]|验证码|驗證碼|password|pasw|secret|token|robotkey|qrcode/i.test(
    label ?? '',
  )
  return { label, before: hidden ? '******' : before, after: hidden ? '******' : after, kind }
})
const operation = z.object({
  id: identifier,
  create_date: z.string(),
  create_name: z.string(),
  ip: z.string().nullish(),
  menu: z.string(),
  action: z.coerce.string().pipe(z.enum(['1', '2', '3'])),
  remark: z
    .array(remark)
    .nullish()
    .transform((items) => items ?? []),
})
export const operationResult = z.object({
  total: z
    .union([z.number(), z.string().regex(/^\d+$/)])
    .transform(Number)
    .pipe(z.number().int().nonnegative()),
  list: z.array(operation),
})
