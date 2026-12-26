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
    const { respond } = createFixture()
    if (operationId === 'getOwnQr' || operationId === 'confirmOtpEnrollment')
      expect(
        respond('POST', '/api/v1/me/otp/enrollments', { password: crypto.randomUUID() }).status,
      ).toBe(201)
    if (operationId === 'getDomainCheck')
      expect(respond('POST', '/api/v1/domains/checks').status).toBe(202)
    const result = respond(config.method, url.href, data)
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

it('待確認綁定限本人使用，重取、確認或登出後舊編號立即失效', () => {
  const { respond, state } = createFixture()
  const url = '/api/v1/me/otp/enrollments'
  const start = (currentOtp?: string) =>
    respond('POST', url, { password: crypto.randomUUID(), currentOtp })
  const finish = (id: number, otp: string) =>
    respond('POST', url + '/enrollment-' + id + '/confirm', { otp })
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 100000).padStart(6, '0')
  expect(start().status).toBe(201)
  expect(start().status).toBe(201)
  expect(finish(1, code).status).toBe(410)
  state.username = 'mia.lin'
  expect(finish(2, code).status).toBe(410)
  state.username = 'alex.chen'
  expect(finish(2, code.slice(1)).status).toBe(422)
  expect(state.users[0]?.otpBound).toBe(false)
  expect(finish(2, code).status).toBe(204)
  expect(finish(2, code).status).toBe(410)
  expect(start().status).toBe(422)
  expect(start(code).status).toBe(201)
  respond('DELETE', '/api/v1/auth/session')
  state.signedIn = true
  expect(finish(3, code).status).toBe(410)
  expect(state.bindingRevision).toBe(1)
  expect(JSON.stringify(state.calls)).not.toMatch(/password|currentOtp|"otp"/i)
})

it('缺少站台、未知站台、唯讀及已鎖定的時區皆不得寫入', () => {
  const { respond, state } = createFixture()
  const path = '/api/v1/settings/site'
  const site = state.sites[0]!
  site.timeZoneLocked = true
  for (const siteId of [undefined, 'unknown', 'main']) {
    expect(respond('PATCH', path, { siteId, timeZone: '1' }).status).toBeGreaterThanOrEqual(400)
  }
  state.readOnly = true
  expect(respond('PATCH', '/api/v1/settings/frontend', { siteId: 'main', disabled: true }).status).toBe(
    403,
  )
  expect(site).toMatchObject({ disabled: false, timeZone: '2' })
})
