import { expect, it } from 'vitest'
import { ipAddress } from './schema'
const validIp = (value: string) => ipAddress.safeParse(value).success
it('白名單只接受單一合法 IP，拒絕網址、網段或多筆輸入', () => {
  for (const address of ['192.0.2.1', '2001:db8::1']) expect(validIp(address)).toBe(true)
  for (const address of ['192.0.2.256', '192.0.2.0/24', 'example.com', '192.0.2.1,192.0.2.2'])
    expect(validIp(address)).toBe(false)
})
