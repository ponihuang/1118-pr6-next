import { z } from 'zod'
import { request, readCookie, ApiError } from '@/shared/api/client'
import { pageParams, parsePage, identifier } from '@/shared/api/page'
import {
  accountRow,
  newFields,
  editFields,
  ownQrSource,
  type Account,
  type CreateAccount,
  type EditAccount,
} from './model'

async function list(page: number, signal: AbortSignal, size: number) {
  return request({ app: 'admin', func: 'pageList', ...pageParams(page, size) }, signal)
}

export async function getAccounts(page: number, signal: AbortSignal, size: number) {
  return parsePage(await list(page, signal, size), accountRow)
}

export async function createAccount(input: CreateAccount) {
  await request({ app: 'admin', func: 'new', ...newFields(input) })
}
export async function updateAccount(input: EditAccount) {
  await request({ app: 'admin', func: 'edit', ...editFields(input) })
}
export async function deleteAccount(id: string) {
  await request({ app: 'admin', func: 'del', id })
}

// 舊介面只有 pageList 回傳的 qrcode。僅在本人開啟彈窗時讀取，關閉即清空。
export async function getOwnQr(account: Account, page: number, signal: AbortSignal, size: number) {
  const name = readCookie('username')
  if (!name || account.username !== name) throw new ApiError('仅限本人查看')
  const schema = z.object({ id: identifier, username: z.string(), qrcode: z.unknown().optional() })
  const result = parsePage(await list(page, signal, size), schema)
  const own = result.rows.find((row) => row.id === account.id && row.username === name)
  return ownQrSource(own?.qrcode, location.origin)
}
