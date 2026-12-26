import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Ajv2020 } from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { parse } from 'yaml'
import { expect, it } from 'vitest'
import { buildRequest } from '@/shared/api/client'
import type { Command } from '@/shared/api/command'
import { defaultBaseURL, endpoints } from '@/shared/api/endpoints'
import { createFixture } from '../fixtures'

type Schema = { $ref?: string; properties?: Record<string, unknown>; required?: string[] }
type Content = {
  content?: { 'application/json': { schema: Schema; example?: Record<string, unknown> } }
}
interface Operation {
  operationId: keyof typeof endpoints
  parameters?: { in?: string; name: string; schema: Schema; example?: unknown; required?: boolean }[]
  requestBody?: Content
  responses: Record<string, Content>
}
const spec: {
  paths: Record<string, Record<string, Operation>>
  components: { schemas: Record<string, Schema> }
} = parse(readFileSync(resolve('../doc/openapi.yaml'), 'utf8'))
const modules = import.meta.glob<Record<string, Command>>(
  ['/src/app/schema.ts', '/src/features/*/schema.ts'],
  { eager: true, import: 'commands' },
)
const definitions = Object.values(modules).flatMap(Object.values)
const operations = Object.entries(spec.paths).flatMap(([path, item]) =>
  Object.entries(item).map(([method, op]) => ({ path, method: method.toUpperCase(), ...op })),
)
const ajv = new Ajv2020({ allowUnionTypes: true })
addFormats(ajv)
// 保留原始本地 $ref，讓 JSON Schema 驗證器從 components 找到同一份定義。
ajv.addKeyword('components')
function validate(schema: Schema, value: unknown) {
  const check = ajv.compile({ components: spec.components, ...schema })
  expect(check(value), ajv.errorsText(check.errors)).toBe(true)
}
it('前端與 OpenAPI 操作一一對應', () => {
  expect(defaultBaseURL).toBe('/api/v1')
  expect(operations.length).toBeGreaterThan(0)
  expect(definitions.map((c) => c.operation).sort()).toEqual(operations.map((o) => o.operationId).sort())
  expect(Object.keys(endpoints).sort()).toEqual(operations.map((o) => o.operationId).sort())
})

it.each(operations)(
  '$method $path 驗證請求與成功回應',
  ({ operationId, method, path, parameters, requestBody, responses }) => {
    const command = definitions.find((c) => c.operation === operationId)!
    const json = requestBody?.content?.['application/json']
    const bodySchema = json?.schema.$ref
      ? spec.components.schemas[json.schema.$ref.split('/').pop()!]
      : undefined
    const fields: Record<string, unknown> = { ...json?.example }
    const args = parameters?.filter((p) => p.in === 'query' || p.in === 'path') ?? []
    const expectedKeys = [...Object.keys(bodySchema?.properties ?? {}), ...args.map((p) => p.name)]
    expect(Object.keys(command.input.shape).sort()).toEqual(expectedKeys.sort())
    const required = new Set([
      ...(bodySchema?.required ?? []),
      ...args.filter((p) => p.required).map((p) => p.name),
    ])
    for (const name of expectedKeys)
      expect(command.input.shape[name]?.safeParse(undefined).success, name).toBe(!required.has(name))
    const query: Record<string, unknown> = {}
    for (const param of args) {
      if (param.example === undefined) continue
      validate(param.schema, param.example)
      fields[param.name] = param.example
      if (param.in === 'path') path = path.replace('{' + param.name + '}', String(param.example))
      else query[param.name] = param.example
    }
    const config = buildRequest(command, fields)
    expect(config.method).toBe(method)
    expect(config.url).toBe(defaultBaseURL + path)
    expect(config.params).toEqual(method === 'GET' ? query : undefined)
    if (config.method !== 'GET') expect(config.headers['X-Requested-With']).toBe('XMLHttpRequest')
    const data = config.method === 'GET' ? undefined : config.data
    expect(data).toEqual(json?.example)
    if (json) validate(json.schema, data)
    const url = new URL(config.url, 'http://localhost')
    for (const [k, v] of Object.entries(config.params ?? {})) url.searchParams.set(k, String(v))
    const result = createFixture().respond(config.method, url.href, data)
    expect(result.status).toBeGreaterThanOrEqual(200)
    expect(result.status).toBeLessThan(300)
    const response = responses[result.status]
    expect(response).toBeDefined()
    if (result.status === 204) expect(result.body).toBeUndefined()
    else validate(response!.content!['application/json'].schema, JSON.parse(JSON.stringify(result.body)))
  },
)

it('工作階段失效回傳 401 及標準錯誤，不回傳憑證', () => {
  const { state, respond } = createFixture()
  state.signedIn = false
  const result = respond('GET', '/api/v1/auth/session')
  expect(result.status).toBe(401)
  validate({ $ref: '#/components/schemas/ErrorResponse' }, result.body)
  expect(result.body).not.toHaveProperty('data')
})

it('敏感資訊只在本人請求時取得，登入回應不包含憑證', () => {
  const { respond } = createFixture()
  const session = respond('GET', '/api/v1/auth/session')
  expect(session.body).toEqual({
    data: { username: 'alex.chen', level: '9999', mustChangePassword: false },
  })
  const page = respond('GET', '/api/v1/accounts?page=1&pageSize=25')
  const data = page.body && 'data' in page.body ? page.body.data : undefined
  expect(data).toMatchObject({ total: 32 })
  expect(JSON.stringify(data)).not.toMatch(/password|qrcode|secret|token/i)
})

it('白名單允許 IPv6，拒絕空白刪除與重複的識別碼', () => {
  const checkIp = ajv.compile({ components: spec.components, $ref: '#/components/schemas/CreateIp' })
  expect(checkIp({ ip: '2001:db8::1' })).toBe(true)
  expect(checkIp({ ip: '192.0.2.500' })).toBe(false)
  const remove = ajv.compile({ components: spec.components, $ref: '#/components/schemas/RemoveIps' })
  expect(remove({ ids: [] })).toBe(false)
  expect(remove({ ids: ['1', '1'] })).toBe(false)
})
