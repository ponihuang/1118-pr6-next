import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import openapiTS, { astToString } from 'openapi-typescript'
import { format, resolveConfig } from 'prettier'
import { parse } from 'yaml'

const source = new URL('../../doc/openapi.yaml', import.meta.url)
const header = '// 由 doc/openapi.yaml 產生。執行 npm run api:generate 更新，請勿手動修改。\n'
const spec = parse(await readFile(source, 'utf8'))
const ast = await openapiTS(source)
const routes = {}
for (const [path, item] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(item)) {
    if (!['get', 'post', 'delete', 'put', 'patch'].includes(method)) continue
    const id = operation.operationId
    if (!id || id in routes) throw Error('缺少或重複 operationId ' + id)
    routes[id] = {
      method: method.toUpperCase(),
      path,
      public: operation.security?.length === 0,
      success: Object.keys(operation.responses)
        .filter((code) => /^2\d\d$/.test(code))
        .map(Number),
    }
  }
}
async function output(name, content) {
  const filepath = fileURLToPath(new URL('../src/shared/api/' + name, import.meta.url))
  const generated = await format(header + content, { ...(await resolveConfig(filepath)), filepath })
  if (process.argv.includes('--check')) {
    const current = await readFile(filepath, 'utf8')
    if (current.replaceAll('\r\n', '\n') !== generated)
      throw Error(name + ' 已過期，請執行 npm run api:generate 並核對差異。')
  } else {
    await writeFile(filepath, generated, 'utf8')
  }
}

await output('openapi.d.ts', astToString(ast))
await output(
  'endpoints.ts',
  "import type { operations } from './openapi'\n" +
    'export const defaultBaseURL = ' +
    JSON.stringify(spec.servers[0].url) +
    '\n' +
    'export const endpoints = ' +
    JSON.stringify(routes) +
    ' as const satisfies Record<keyof operations, unknown>\n',
)
console.log('OpenAPI 已核對 ' + Object.keys(routes).length + ' 個操作。')
