import { expect, it, vi } from 'vitest'
import { request } from '@/shared/api/client'
import { logPage } from './api'
import { operationPage, operationParams, type OperationFilters } from './operationLog'

vi.mock('@/shared/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/api/client')>()),
  request: vi.fn(),
}))
const empty: OperationFilters = { dates: null, operator: '', ip: '', menu: '', action: '' }

it('日期涵蓋整天，清除日期時不傳時間限制', () => {
  expect(
    operationParams({
      ...empty,
      dates: ['2026-12-24', '2026-12-24'],
      operator: ' alex.chen ',
      ip: ' 192.0.2.12 ',
    }),
  ).toEqual({
    area_start: '2026-12-24 00:00:00',
    area_end: '2026-12-24 23:59:59',
    create_name: 'alex.chen',
    ip: '192.0.2.12',
    menu_id: '',
    action: '',
  })
  expect(operationParams(empty)).toMatchObject({ area_start: '', area_end: '' })
})

it('登入紀錄相容純登入清單，排除明確標為登出的資料', async () => {
  const event = { create_name: 'alex.chen', create_date: '2026-12-24 10:18:00' }
  vi.mocked(request).mockResolvedValueOnce({
    totalColumns: '3',
    pageData: [event, { ...event, action: '登录' }, { ...event, action: '登出' }],
  })
  const result = await logPage(1, new AbortController().signal, 10)
  expect(result).toEqual({ rows: [event, { ...event, action: '登录' }], total: 2 })
})

it('操作紀錄的敏感欄位不顯示原值與新值', async () => {
  vi.mocked(request).mockResolvedValueOnce({
    total: 1,
    list: [
      {
        id: '1',
        create_name: 'alex.chen',
        create_date: '2026-12-24 10:18:00',
        menu: '帐号管理',
        action: 2,
        remark: [['密码', 'before', 'after', '1']],
      },
    ],
  })
  const { rows } = await operationPage(operationParams(empty), 1, new AbortController().signal, 25)
  expect(rows[0]?.remark[0]).toMatchObject({ before: '******', after: '******' })
})
