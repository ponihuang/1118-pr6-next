import { z } from 'zod'
import { request, decode } from '@/shared/api/client'
import { identifier } from '@/shared/api/page'

export const actions = {
  '1': { label: '新增', style: 'add' },
  '2': { label: '修改', style: 'edit' },
  '3': { label: '删除', style: 'delete' },
} as const

export type OperationFilters = {
  dates: [string, string] | null
  operator: string
  ip: string
  menu: string
  action: keyof typeof actions | ''
}

export function operationParams({ dates, operator, ip, menu, action }: OperationFilters) {
  // 使用紀錄所屬日期，避免轉換瀏覽器時區造成日期偏移。
  return {
    area_start: dates?.[0] ? dates[0] + ' 00:00:00' : '',
    area_end: dates?.[1] ? dates[1] + ' 23:59:59' : '',
    create_name: operator.trim(),
    ip: ip.trim(),
    menu_id: menu,
    action,
  }
}
type Params = ReturnType<typeof operationParams>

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
const response = z.object({
  total: z
    .union([z.number(), z.string().regex(/^\d+$/)])
    .transform(Number)
    .pipe(z.number().int().nonnegative()),
  list: z.array(operation),
})

// 共用請求層固定使用主系統 sys，畫面不接受子系統 mod。
export async function operationPage(params: Params, page: number, signal: AbortSignal, size: number) {
  const result = await request(
    {
      app: 'action_log',
      func: 'list',
      list: { ...params, authority: 2, limit: size, offset: (page - 1) * size },
    },
    signal,
  )
  const { list, total } = decode(response, result)
  return { rows: list, total }
}
