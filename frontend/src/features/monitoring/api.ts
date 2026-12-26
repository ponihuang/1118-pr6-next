import { commands, loginRow, robotList } from './schema'
import { request, decode } from '@/shared/api/client'
import { parsePage, pageParams } from '@/shared/api/page'

export async function logPage(page: number, signal: AbortSignal, size: number) {
  return parsePage(await request(commands.loginLog, pageParams(page, size), signal), loginRow)
}

export async function robots(signal: AbortSignal) {
  const data = await request(commands.status, {}, signal)
  return decode(robotList, data)
}
