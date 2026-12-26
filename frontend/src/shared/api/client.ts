import { readCookie, goToLogin } from '@/shared/api/browser'
export { readCookie, goToLogin, writeCookie } from '@/shared/api/browser'
import axios from 'axios'
import { z } from 'zod'

import type { Command, Fields } from './command'
const resultSchema = z.object({
  result: z.union([z.string(), z.number()]).transform(String),
  data: z.unknown().optional(),
  error: z.array(z.unknown()).optional(),
})

export class ApiError extends Error {}
export function errorText(error: unknown): string {
  return error instanceof ApiError ? error.message : '请求失败，请稍后重试'
}

function isConnectionCheck(command: Command) {
  return command.app === 'login' && command.func === 'connect'
}

// PR6 的路由驗證用原始 JSON，其餘操作會先做一次 URI 編碼。
export function encodeRequest<C extends Command>(command: C, fields: NoInfer<Fields<C>>, token: string) {
  const parsed = command.input.safeParse(fields)
  if (!parsed.success) throw new ApiError('请求参数格式异常')
  const json = JSON.stringify({
    token,
    data: { ...parsed.data, mod: 'sys', app: command.app, func: command.func },
  })
  const form = new FormData()
  form.append('JDATA', isConnectionCheck(command) ? json : encodeURIComponent(json))
  return form
}

export async function request<C extends Command>(
  command: C,
  fields: NoInfer<Fields<C>>,
  signal?: AbortSignal,
): Promise<unknown> {
  const endpoint = import.meta.env.VITE_API_URL?.trim()
  if (!endpoint) throw new ApiError('尚未配置 VITE_API_URL，请先设置后台接口地址。')
  const signingIn = command.app === 'login' && (command.func === 'login' || command.func === 'ip')
  const form = encodeRequest(command, fields, signingIn ? '' : readCookie('token'))
  let body: unknown
  try {
    const response = await axios.post<unknown>(endpoint, form, { timeout: 20000, signal })
    body = response.data
  } catch (e) {
    if (axios.isAxiosError(e)) {
      if (e.response?.status === 401) {
        if (signingIn) throw new ApiError('登录失败，请检查帐号和验证信息')
        goToLogin()
      }
      if (e.response?.status === 403) throw new ApiError('没有操作权限')
      if (e.code === 'ECONNABORTED') throw new ApiError('请求超时，请确认当前状态后再试')
    }
    throw new ApiError('无法连接服务器，请检查网络或接口配置')
  }
  const parsed = resultSchema.safeParse(body)
  if (!parsed.success) throw new ApiError('接口返回格式异常')
  const { result, error, data } = parsed.data
  if (result === '1') return data
  if (!signingIn && (String(error?.[1]) === '1' || isConnectionCheck(command))) goToLogin()
  throw new ApiError(typeof error?.[0] === 'string' && error[0] ? error[0] : '操作失败，请稍后重试')
}

export function decode<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value)
  if (!parsed.success) throw new ApiError('返回数据格式异常，请刷新或联系管理员')
  return parsed.data
}
