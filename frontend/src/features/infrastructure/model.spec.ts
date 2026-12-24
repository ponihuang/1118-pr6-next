import { expect, it } from 'vitest'
import { validHost } from './model'
it('網域可用子網域萬用字元和指定連接埠，不接受路徑、協定或帳密', () => {
  for (const name of [
    'example.com',
    '*.example.com',
    'admin.example.org:8443',
    '*.pr6.example.com:65535',
  ])
    expect(validHost(name)).toBe(true)
  for (const name of [
    'a',
    'x.example.com:0',
    'x.example.com:65536',
    'a.example.com:',
    'https://a.example.com',
    'u@a.example.com',
    '*.a.example.com/',
    'a..example.com',
    '1.2.3.4',
    'a*.example.com',
  ])
    expect(validHost(name)).toBe(false)
})
