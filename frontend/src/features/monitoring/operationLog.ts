import { commands, operationRow } from './schema'
import { parsePage, pageParams } from '@/shared/api/page'
import { request } from '@/shared/api/client'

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
  return {
    ...(dates ? { startDate: dates[0], endDate: dates[1] } : {}),
    ...(operator.trim() ? { username: operator.trim() } : {}),
    ...(ip.trim() ? { ip: ip.trim() } : {}),
    ...(menu ? { menuId: menu } : {}),
    ...(action ? { action } : {}),
  }
}
type Params = ReturnType<typeof operationParams>

export async function operationPage(params: Params, page: number, signal: AbortSignal, size: number) {
  const result = await request(commands.operations, { ...params, ...pageParams(page, size) }, signal)
  return parsePage(result, operationRow)
}
