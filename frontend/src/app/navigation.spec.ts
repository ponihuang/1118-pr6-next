import { it, expect } from 'vitest'
import { activeSystem, accessByPath } from './navigation'

it('依固定欄位辨識系統，不依賴名稱或翻譯', () => {
  const system = { uuid: 'primary', english_name: 'system_setting', name: '任意名稱' }
  expect(activeSystem([system])).toEqual(system)
  expect(activeSystem([{ ...system, english_name: null }], 'primary')).toMatchObject({ uuid: 'primary' })
  expect(() => activeSystem([system], 'invalid')).toThrow()
  expect(() => activeSystem([system, system])).toThrow()
})
it('拒絕明示禁用與未知狀態，保留唯讀權限', () => {
  const read = (level: unknown) =>
    accessByPath({ sidebar: [{ children: [{ url: '/admin_setup', level }] }] }).admin_setup
  expect(read(undefined)).toBe('read')
  expect(read(0)).toBe('hidden')
  expect(read('1')).toBe('read')
  expect(read('2')).toBe('write')
  expect(read('bad')).toBe('hidden')
  expect(accessByPath({ sidebar: [] })).toEqual({})
})

it('即使舊選單仍提供建站權限，主系統也不註冊這個入口', () => {
  expect(
    accessByPath({
      sidebar: [
        {
          children: [
            { url: 'site_setup', level: 2 },
            { url: 'domain_setup', level: 1 },
          ],
        },
      ],
    }),
  ).toEqual({ domain_setup: 'read' })
})
