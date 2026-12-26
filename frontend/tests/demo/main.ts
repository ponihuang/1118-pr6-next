import axios, { AxiosError } from 'axios'
import { bindingService } from '@/features/accounts'
import { createAdminApp } from '@/app/create'
import { createFixture } from '../fixtures'

const fixture = createFixture()
axios.defaults.adapter = async (config) => {
  const result = fixture.respond(
    config.method ?? 'GET',
    axios.getUri(config),
    config.data ? JSON.parse(config.data) : undefined,
  )
  const response = {
    data: structuredClone(result.body),
    status: result.status,
    statusText: '',
    headers: {},
    config,
  }
  if (result.status >= 400) throw new AxiosError('模拟请求失败', undefined, config, undefined, response)
  return response
}
const app = createAdminApp()
const bound = new Set(['mia.lin', 'kevin.wu', 'audit_bot', 'yuki.hsu'])
app.provide(bindingService, {
  masked: true,
  isBound: (username) => bound.has(username),
})
app.mount('#app')
