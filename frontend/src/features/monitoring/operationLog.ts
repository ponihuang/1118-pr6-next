import { commands, operationResult } from './schema'
import { request, decode } from '@/shared/api/client'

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
  // 使用紀錄所屬日期，避免轉換瀏覽器時區造成日期偏移。
  return {
    area_start: dates?.[0] ? dates[0] + ' 00:00:00' : '',
    area_end: dates?.[1] ? dates[1] + ' 23:59:59' : '',
    create_name: operator.trim(),
    ip: ip.trim(),
    menu_id: menu,
    action,
  }
}
type Params = ReturnType<typeof operationParams>

// 共用請求層固定使用主系統 sys，畫面不接受子系統 mod。
export async function operationPage(params: Params, page: number, signal: AbortSignal, size: number) {
  const result = await request(
    commands.operations,
    {
      list: { ...params, authority: 2, limit: size, offset: (page - 1) * size },
    },
    signal,
  )
  const { list, total } = decode(operationResult, result)
  return { rows: list, total }
}
