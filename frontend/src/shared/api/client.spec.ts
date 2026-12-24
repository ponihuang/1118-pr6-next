import { describe, it, expect } from 'vitest'
import { encodeRequest } from './client'
import { pageParams, parsePage } from './page'
import { z } from 'zod'

describe('PR6 協定', () => {
  it('只對一般請求使用一次 URI 編碼', () => {
    const id = crypto.randomUUID()
    for (const command of [
      { app: 'login', func: 'connect' },
      { app: 'admin', func: 'edit', name: '繁體&简体+%' },
    ]) {
      const form = encodeRequest(command, id)
      const field = String(form.get('JDATA'))
      const json = JSON.stringify({ token: id, data: { ...command, mod: 'sys' } })
      expect(field === (command.func === 'connect' ? json : encodeURIComponent(json))).toBe(true)
      expect([...form.keys()]).toEqual(['JDATA'])
    }
  })
  it('每頁 25 筆，拒絕格式錯誤的清單', () => {
    expect(pageParams(2)).toEqual({ page: '2', rows: '25' })
    expect(parsePage({ totalColumns: '0', pageData: [] }, z.string())).toEqual({ total: 0, rows: [] })
    for (const totalColumns of ['', 'abc', -1, 5.5])
      expect(() => parsePage({ totalColumns, pageData: [] }, z.string())).toThrow()
  })
})
