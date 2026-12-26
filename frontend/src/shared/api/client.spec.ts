import { describe, it, expect, expectTypeOf } from 'vitest'
import { command, pageFields } from './command'
import { encodeRequest } from './client'
import { pageParams, parsePage } from './page'
import { z } from 'zod'

describe('PR6 協定', () => {
  it('分頁請求從指令推導出必要的字串欄位', () => {
    const page = command('admin', 'pageList', pageFields)
    expect(page.input.parse(pageParams(2))).toEqual({ page: '2', rows: '25' })
    expect(page.input.safeParse({ page: 2, rows: 25 }).success).toBe(false)
    expectTypeOf<Parameters<typeof encodeRequest<typeof page>>[1]>().toEqualTypeOf<{
      page: string
      rows: string
    }>()
  })
  it('只對一般請求使用一次 URI 編碼', () => {
    const id = crypto.randomUUID()
    const connect = command('login', 'connect', {})
    const edit = command('admin', 'edit', { name: z.string() })
    const name = '繁體&简体+%'
    const raw = encodeRequest(connect, {}, id)
    const normal = encodeRequest(edit, { name }, id)
    const field = String(normal.get('JDATA'))
    expect(JSON.parse(String(raw.get('JDATA')))).toEqual({
      token: id,
      data: { app: 'login', func: 'connect', mod: 'sys' },
    })
    expect(JSON.parse(decodeURIComponent(field))).toEqual({
      token: id,
      data: { app: 'admin', func: 'edit', mod: 'sys', name },
    })
    expect(field).toBe(encodeURIComponent(decodeURIComponent(field)))
    expect([...normal.keys()]).toEqual(['JDATA'])
  })
  it('拒絕未定義欄位與不合格式的請求，不把輸入值放入錯誤訊息', () => {
    const edit = command('admin', 'edit', { id: z.string().min(1) })
    const extra = { id: '1', name: 'unexpected' }
    expect(() => encodeRequest(edit, extra, '')).toThrow('请求参数格式异常')
    expect(() => encodeRequest(edit, { id: '' }, '')).toThrow('请求参数格式异常')
  })
  it('每頁 25 筆，拒絕格式錯誤的清單', () => {
    expect(parsePage({ totalColumns: '0', pageData: [] }, z.string())).toEqual({ total: 0, rows: [] })
    for (const totalColumns of ['', 'abc', -1, 5.5])
      expect(() => parsePage({ totalColumns, pageData: [] }, z.string())).toThrow()
  })
})
