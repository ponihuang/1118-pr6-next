import { request, decode } from '@/shared/api/client'
import type { DomainService } from './model'
import { commands, domains } from './schema'

const usage = { 前台: 'frontend', 后台: 'backend', API: 'api' } as const
export const service: DomainService = {
  async domains(signal) {
    return decode(domains, await request(commands.list, {}, signal))
  },
  async save(row) {
    const fields = { systemId: row.systemId, host: row.host, usage: usage[row.usage] }
    if (row.id) await request(commands.update, { id: row.id, ...fields })
    else await request(commands.create, fields)
  },
  async check() {
    await request(commands.check, {})
  },
  async certificate(id) {
    await request(commands.certificate, { id })
  },
}
