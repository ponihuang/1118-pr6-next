import type { z } from 'zod'
import type { domainCheck } from './schema'
export type DomainCheck = z.infer<typeof domainCheck>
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
export type DomainService = {
  domains: (signal: AbortSignal) => Promise<Domain[]>
  save: (row: Pick<Domain, 'systemId' | 'usage' | 'host' | 'id'>) => Promise<void>
  check: (signal: AbortSignal) => Promise<DomainCheck>
  progress: (checkId: string, signal: AbortSignal) => Promise<DomainCheck>
  certificate: (id: string) => Promise<void>
}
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
