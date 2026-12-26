import { it, expect } from 'vitest'
import { accountRow } from './schema'
import { canEdit, editFields, newFields, ownQrSource } from './model'

const wire = {
  id: '12',
  username: 'test.user',
  name: '陳柏宇',
  level: '99',
  active: true,
  otpEnabled: false,
  otpBound: true,
  robot: true,
  qrcode: 'not-for-state',
}
it('使用布林狀態，不把 QR 碼保留在清單', () => {
  const user = accountRow.parse(wire)
  expect(user).toMatchObject({
    id: '12',
    name: '陳柏宇',
    active: true,
    otp: false,
    otpBound: true,
    robot: true,
    lastIP: '-',
  })
  expect(user).not.toHaveProperty('qrcode')
  expect(canEdit(user)).toBe(true)
  expect(accountRow.safeParse({ ...wire, otpEnabled: 'invalid' }).success).toBe(false)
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
    password: crypto.randomUUID(),
  }
  expect(editFields(input)).toEqual({
    id: '12',
    name: '更新昵称',
    active: false,
    otpEnabled: true,
    robot: false,
  })
})
it('新增時保留密碼內容，不把啟用與 OTP 狀態帶入', () => {
  const password = ' ' + crypto.randomUUID() + ' '
  const fields = newFields({ username: ' tester ', name: ' 甲 ', level: '99', robot: true, password })
  expect(fields.password === password).toBe(true)
  expect(fields.username).toBe('tester')
  expect(fields.robot).toBe(true)
  expect(fields).not.toHaveProperty('active')
  expect(fields).not.toHaveProperty('otpEnabled')
})
it('拒絕來源不符的綁定圖片', () => {
  const origin = 'https://app.invalid'
  expect(() => ownQrSource('https://other.invalid/img', origin)).toThrow()
  expect(() => ownQrSource('', origin)).toThrow()
  expect(ownQrSource('/qr/1', origin)).toBe(origin + '/qr/1')
})
