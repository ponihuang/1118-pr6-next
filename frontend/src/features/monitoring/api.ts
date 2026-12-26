import { commands, loginRow, robotList } from './schema'
import { request, decode } from '@/shared/api/client'
import { parsePage } from '@/shared/api/page'

export async function logPage(page: number, signal: AbortSignal, size: number) {
  const result = parsePage(await request(commands.loginLog, { page, rows: size }, signal), loginRow)
  // 舊介面可能包含登出，沒有動作欄位的純登入紀錄也要相容。
  const rows = result.rows.filter(
    ({ action }) => !action || /^(登录|登入|登錄|login)$/i.test(action.trim()),
  )
  return { rows, total: result.total === result.rows.length ? rows.length : result.total }
}

export async function robots(signal: AbortSignal) {
  const data = await request(commands.status, {}, signal)
  return decode(robotList, data)
}
