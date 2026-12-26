import { expect, it, vi } from 'vitest'
import { request } from '@/shared/api/client'
import { logPage } from './api'
import { operationPage, operationParams, type OperationFilters } from './operationLog'

vi.mock('@/shared/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/api/client')>()),
  request: vi.fn(),
}))
const empty: OperationFilters = { dates: null, operator: '', ip: '', menu: '', action: '' }

it('保留年月日，不傳空值或子系統參數', () => {
  expect(
    operationParams({
      ...empty,
      dates: ['2026-12-24', '2026-12-24'],
      operator: ' alex.chen ',
      ip: ' 192.0.2.12 ',
    }),
  ).toEqual({ startDate: '2026-12-24', endDate: '2026-12-24', username: 'alex.chen', ip: '192.0.2.12' })
  expect(operationParams(empty)).toEqual({})
})
it('登入紀錄只送數字分頁，直接使用後端登入事件總數', async () => {
  const event = { username: 'alex.chen', createdAt: '2026-12-24 10:18:00' }
  vi.mocked(request).mockResolvedValueOnce({ total: 101, items: [event] })
  const { signal } = new AbortController()
  expect(await logPage(1, signal, 10)).toEqual({ rows: [event], total: 101 })
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({ operation: 'listLoginLogs' }),
    { page: 1, pageSize: 10 },
    signal,
  )
})
it('操作紀錄的敏感欄位不顯示原值與新值', async () => {
  vi.mocked(request).mockResolvedValueOnce({
    total: 1,
    items: [
      {
        id: '1',
        username: 'alex.chen',
        createdAt: '2026-12-24 10:18:00',
        menu: '帐号管理',
        action: '2',
        changes: [{ label: '密码', before: 'before', after: 'after', kind: '1' }],
      },
    ],
  })
  const { rows } = await operationPage(operationParams(empty), 1, new AbortController().signal, 25)
  expect(rows[0]?.changes[0]).toMatchObject({ before: '******', after: '******' })
})
