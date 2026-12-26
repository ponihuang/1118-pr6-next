import { describe, it, expect, expectTypeOf, vi } from 'vitest'
import { z } from 'zod'
import { command, pageFields, id } from './command'
import { buildRequest, request } from './client'
import { pageParams, parsePage } from './page'

describe('REST v1', () => {
  it('數字分頁只出現在查詢字串', () => {
    const list = command('listAccounts', pageFields)
    expectTypeOf<Parameters<typeof request<typeof list>>[1]>().toEqualTypeOf<{
      page: number
      pageSize: number
    }>()
    expect(buildRequest(list, pageParams(2))).toEqual({
      method: 'GET',
      url: '/api/v1/accounts',
      params: { page: 2, pageSize: 25 },
    })
    expect(list.input.safeParse({ page: '2', pageSize: '25' }).success).toBe(false)
  })
  it('路徑識別碼不會進入 JSON，保留原始文字', () => {
    const edit = command('updateAccount', {
      id,
      name: z.string(),
      active: z.boolean(),
      otpEnabled: z.boolean(),
      robot: z.boolean(),
    })
    const data = { name: '繁體&简体+%', active: true, otpEnabled: false, robot: false }
    expect(buildRequest(edit, { id: '101', ...data })).toEqual({
      method: 'PATCH',
      url: '/api/v1/accounts/101',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      data,
    })
  })
  it('拒絕路徑穿越及未定義欄位，錯誤不含輸入值', () => {
    const remove = command('deleteAccount', { id })
    const extra = { id: '1', name: 'unexpected' }
    expect(() => buildRequest(remove, extra)).toThrow('请求参数格式异常')
    expect(() => buildRequest(remove, { id: '../me' })).toThrow('请求参数格式异常')
    expect(buildRequest(remove, { id: '1' })).not.toHaveProperty('data')
  })
  it('拒絕舊分頁格式與不合法的總數', () => {
    expect(parsePage({ total: 0, items: [] }, z.string())).toEqual({ total: 0, rows: [] })
    for (const total of ['0', null, -1, 1.5])
      expect(() => parsePage({ total, items: [] }, z.string())).toThrow()
    expect(() => parsePage({ totalColumns: '1', pageData: [] }, z.string())).toThrow()
  })
  it('中止訊號和逾時設定會傳給傳輸層，成功狀態必須符合契約', async () => {
    const { default: axios } = await import('axios')
    const send = vi
      .spyOn(axios, 'request')
      .mockResolvedValueOnce({ status: 200, data: { data: { ip: '192.0.2.1' } } })
      .mockResolvedValueOnce({ status: 204 })
    try {
      const source = command('getSourceIp', {})
      const { signal } = new AbortController()
      await expect(request(source, {}, signal)).resolves.toEqual({ ip: '192.0.2.1' })
      expect(send).toHaveBeenCalledWith(expect.objectContaining({ signal, timeout: 20000 }))
      await expect(request(source, {})).rejects.toThrow('接口状态异常')
    } finally {
      send.mockRestore()
    }
  })
})
