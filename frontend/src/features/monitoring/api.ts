import { z } from 'zod'
import { request, decode } from '@/shared/api/client'
import { parsePage } from '@/shared/api/page'

const optional = z.string().nullish()
const loginRow = z.object({
  create_name: z.string(),
  client_ip: optional,
  create_date: z.string(),
  action: optional,
})

export async function logPage(page: number, signal: AbortSignal, size: number) {
  const result = parsePage(
    await request({ app: 'login', func: 'log', page, rows: size }, signal),
    loginRow,
  )
  // 舊介面可能包含登出，沒有動作欄位的純登入紀錄也要相容。
  const rows = result.rows.filter(
    ({ action }) => !action || /^(登录|登入|登錄|login)$/i.test(action.trim()),
  )
  return { rows, total: result.total === result.rows.length ? rows.length : result.total }
}

const robot = z.object({
  username: z.string(),
  name: optional,
  status: z.union([z.literal(0), z.literal(1), z.enum(['0', '1'])]).transform(String),
})
export async function robots(signal: AbortSignal) {
  const data = await request({ app: 'admin', func: 'status' }, signal)
  return decode(z.array(robot), data)
}
