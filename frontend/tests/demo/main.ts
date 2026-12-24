import axios from 'axios'
import { bindingService } from '@/features/accounts'
import { createAdminApp } from '@/app/create'
import { infrastructure } from '@/features/infrastructure'
import { createFixture } from '../fixture'
import { createInfrastructure } from './services'

const fixture = createFixture()
axios.defaults.adapter = async (config) => {
  const field = config.data instanceof FormData ? config.data.get('JDATA') : undefined
  if (typeof field !== 'string') throw new Error('Invalid input')
  const data = structuredClone(fixture.respond(field))
  return { data, status: 200, statusText: 'OK', headers: {}, config }
}
const app = createAdminApp()
app.provide(infrastructure, createInfrastructure())
const bound = new Set(['mia.lin', 'kevin.wu', 'audit_bot', 'yuki.hsu'])
app.provide(bindingService, {
  masked: true,
  isBound: (username) => bound.has(username),
})
app.mount('#app')
