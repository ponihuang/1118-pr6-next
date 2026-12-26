import { it, expect } from 'vitest'
import { accountRow } from './schema'
import { canEdit, editFields, newFields, ownQrSource } from './model'

const wire = {
  id: 12,
  username: 'test.user',
  name: '陳柏宇',
  level: 99,
  is_disable: '0',
  otp_disable: 1,
  is_robot: 1,
  qrcode: 'not-for-state',
}
it('狀態旗標按原協定解讀，不把 QR 碼保留在清單', () => {
  const user = accountRow.parse(wire)
  expect(user).toMatchObject({
    id: '12',
    name: '陳柏宇',
    active: true,
    otp: false,
    robot: true,
    lastIP: '-',
  })
  expect(user).not.toHaveProperty('qrcode')
  expect(canEdit(accountRow.parse({ ...wire, otp_disable: 'invalid' }))).toBe(false)
})
it('編輯只送可修改欄位，不重設密碼、等級或群組', () => {
  const input = {
    ...wire,
    id: '12',
    active: false,
    otp: true,
    robot: false,
    name: '  更新昵称 ',
    level: '0',
    supw_admin: '0',
  }
  expect(editFields(input)).toEqual({
    id: '12',
    name: '更新昵称',
    is_disable: '1',
    otp_disable: '0',
    is_robot: '0',
  })
})
it('新增時保留密碼內容，不把啟用與 OTP 狀態帶入', () => {
  const password = ' ' + crypto.randomUUID() + ' '
  const fields = newFields({ username: ' tester ', name: ' 甲 ', level: '99', robot: true, password })
  expect(fields.pasw === password).toBe(true)
  expect(fields.username).toBe('tester')
  expect(fields.is_robot).toBe('1')
  expect(fields).not.toHaveProperty('is_disable')
  expect(fields).not.toHaveProperty('otp_disable')
})
it('拒絕來源不符的綁定圖片', () => {
  const origin = 'https://app.invalid'
  expect(() => ownQrSource('https://other.invalid/img', origin)).toThrow()
  expect(() => ownQrSource('', origin)).toThrow()
  expect(ownQrSource('/qr/1', origin)).toBe(origin + '/qr/1')
})
