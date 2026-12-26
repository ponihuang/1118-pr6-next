import { accountRow, qrResult, enrollment, commands } from './schema'
import { request, decode } from '@/shared/api/client'
import { pageParams, parsePage } from '@/shared/api/page'
import { newFields, editFields, ownQrSource, type CreateAccount, type EditAccount } from './model'

async function list(page: number, signal: AbortSignal, size: number) {
  return request(commands.list, { ...pageParams(page, size) }, signal)
}

export async function getAccounts(page: number, signal: AbortSignal, size: number) {
  return parsePage(await list(page, signal, size), accountRow)
}

export async function createAccount(input: CreateAccount) {
  await request(commands.create, { ...newFields(input) })
}
export async function updateAccount(input: EditAccount) {
  await request(commands.edit, { ...editFields(input) })
}
export async function deleteAccount(id: string) {
  await request(commands.remove, { id })
}

// 身分由伺服器依工作階段判斷，不傳帳號或分頁，也不從清單取圖。
export async function beginEnrollment(
  password: string,
  currentOtp: string | undefined,
  signal: AbortSignal,
) {
  const fields = { password, ...(currentOtp ? { currentOtp } : {}) }
  return decode(enrollment, await request(commands.begin, fields, signal))
}
export async function confirmEnrollment(enrollmentId: string, otp: string, signal: AbortSignal) {
  await request(commands.confirm, { enrollmentId, otp }, signal)
}
export async function getOwnQr(enrollmentId: string, signal: AbortSignal) {
  const result = decode(qrResult, await request(commands.qr, { enrollmentId }, signal))
  return ownQrSource(result.image, location.origin)
}
