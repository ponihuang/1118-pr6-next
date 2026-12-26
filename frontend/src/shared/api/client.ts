import axios from 'axios'
import { z } from 'zod'
import { goToLogin } from '@/shared/api/browser'
import { id, type Command, type Fields } from './command'
import { defaultBaseURL, endpoints } from './endpoints'

export { goToLogin }

export class ApiError extends Error {
  readonly status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }
}
export function errorText(error: unknown): string {
  return error instanceof ApiError ? error.message : '请求失败，请稍后重试'
}

const success = z.object({ data: z.unknown() }).refine((value) => 'data' in value)
const failure = z.object({ error: z.object({ code: z.string(), message: z.string().min(1) }) })

// 路徑、HTTP 方法與成功狀態由 OpenAPI 產生，已填入路徑的參數不再放入查詢或本文。
export function buildRequest(command: Command, fields: unknown) {
  const parsed = command.input.safeParse(fields)
  if (!parsed.success) throw new ApiError('请求参数格式异常')
  const rest: Record<string, unknown> = { ...parsed.data }
  const endpoint = endpoints[command.operation]
  const path = endpoint.path.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = id.safeParse(rest[key])
    if (!value.success) throw new ApiError('路径参数格式异常')
    delete rest[key]
    return encodeURIComponent(value.data)
  })
  const base = import.meta.env.VITE_API_URL?.trim() || defaultBaseURL
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\/?$/.test(base)) throw new ApiError('请配置同源 API 路径')
  const url = base.replace(/\/$/, '') + path
  const { method } = endpoint
  if (method === 'GET') return { url, method, params: rest }
  return {
    url,
    method,
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    ...(Object.keys(rest).length ? { data: rest } : {}),
  }
}

export async function request<C extends Command>(
  command: C,
  fields: NoInfer<Fields<C>>,
  signal?: AbortSignal,
): Promise<unknown> {
  const config = buildRequest(command, fields)
  const endpoint = endpoints[command.operation]
  try {
    const { data, status } = await axios.request<unknown>({ ...config, timeout: 20000, signal })
    if (!endpoint.success.some((code) => code === status)) throw new ApiError('接口状态异常')
    return status === 204 ? undefined : decode(success, data).data
  } catch (e) {
    if (e instanceof ApiError) throw e
    if (axios.isAxiosError(e)) {
      const status = e.response?.status
      if (status === 401) {
        if (endpoint.public) throw new ApiError('登录失败，请检查帐号和验证信息')
        if (!signal?.aborted) goToLogin()
        throw new ApiError('登录已过期，请重新登录')
      }
      if (status === 403) throw new ApiError('没有操作权限')
      if (e.code === 'ECONNABORTED') throw new ApiError('请求超时，请确认当前状态后再试')
      if (status && status >= 400 && status < 500) {
        const result = failure.safeParse(e.response?.data)
        if (result.success) throw new ApiError(result.data.error.message, status)
      }
      if (status) throw new ApiError('请求失败，请稍后重试')
    }
    throw new ApiError('无法连接服务器，请检查网络或接口配置')
  }
}

export function decode<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value)
  if (!parsed.success) throw new ApiError('返回数据格式异常，请刷新或联系管理员')
  return parsed.data
}
