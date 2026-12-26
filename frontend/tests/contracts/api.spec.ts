import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { expect, it } from 'vitest'
import { routes } from '@/app/pages'
import type { Command } from '@/shared/api/command'
import { encodeRequest } from '@/shared/api/client'
import { createFixture } from '../fixtures'

const path = resolve('../doc/API.md')
const doc = readFileSync(path, 'utf8')
const schemas = import.meta.glob<Record<string, Command>>(
  ['/src/app/schema.ts', '/src/features/*/schema.ts'],
  { eager: true, import: 'commands' },
)
const definitions = Object.values(schemas).flatMap(Object.values)
const key = (c: Command) => c.app + '.' + c.func
const examples = Array.from(doc.matchAll(/^\|\s*`(\w+\.\w+)`\s*\|\s*`(\{.*?\})`\s*\|/gm), (m) => ({
  name: m[1]!,
  fields: JSON.parse(m[2]!) as Record<string, unknown>,
}))

it('API 文件與模組指令一一對應，不重複註冊', () => {
  const keys = definitions.map(key)
  expect(keys.length).toBeGreaterThan(0)
  expect(new Set(keys).size).toBe(keys.length)
  expect(examples.map((item) => item.name).sort()).toEqual(keys.sort())
})
it.each(examples)('$name 文件範例符合請求規格與模擬服務', ({ name, fields }) => {
  const command = definitions.find((c) => key(c) === name)!
  const form = encodeRequest(command, fields, '')
  const field = form.get('JDATA')
  if (typeof field !== 'string') throw Error('Missing JDATA')
  const parsed = JSON.parse(name === 'login.connect' ? field : decodeURIComponent(field))
  expect(parsed.data).toEqual({ ...fields, mod: 'sys', app: command.app, func: command.func })
  expect(createFixture().respond(field).result).toBe('1')
})

it('文件涵蓋已註冊路由，所有前端原始碼連結有效', () => {
  const paths = Array.from(doc.matchAll(/^\| \[.*?\]\(#.*?\) \| `(\/[^`?]*)/gm), (m) => m[1])
  expect(paths.sort()).toEqual(routes.map((route) => route.path).sort())
  const links = Array.from(doc.matchAll(/\]\((\.\.\/frontend\/[^)#]*)/g), (m) => m[1]!)
  expect(links.length).toBeGreaterThan(0)
  for (const source of links) expect(existsSync(resolve(dirname(path), source)), source).toBe(true)
})
