import type { InjectionKey } from 'vue'

export type SystemOption = { uuid: string; name: string }
export const uses = ['前台', '后台', 'API'] as const
export type Usage = (typeof uses)[number]
export type Domain = {
  id: string
  systemId: string
  usage: Usage
  host: string
  certificate: boolean
  status: '未检测' | '正常' | '异常'
  checkedAt?: string
}
// 待後端提供合約後，由應用入口注入實作，畫面不直接連線至使用者填寫的域名。
export type Infrastructure = {
  domains: (signal: AbortSignal) => Promise<Domain[]>
  save: (row: Pick<Domain, 'systemId' | 'usage' | 'host' | 'id'>) => Promise<void>
  check: () => Promise<void>
  certificate: (id: string) => Promise<void>
}
export const infrastructure: InjectionKey<Infrastructure> = Symbol('infrastructure')
export function validHost(input: string) {
  const parts = input.trim().toLowerCase().split(':')
  if (parts.length > 2) return false
  const [base, port] = parts
  if (port !== undefined && (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535))
    return false
  const host = base?.replace(/^\*\./, '') ?? ''
  const labels = host.split('.')
  return (
    host.length <= 253 &&
    labels.length >= 2 &&
    labels.every((s) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)) &&
    /[a-z]/.test(labels.at(-1) ?? '')
  )
}
