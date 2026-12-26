import { request, decode, ApiError } from '@/shared/api/client'
import type { DomainService } from './model'
import { commands, domains, domainCheck } from './schema'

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
  async check(signal) {
    return decode(domainCheck, await request(commands.check, {}, signal))
  },
  async progress(checkId, signal) {
    const result = decode(domainCheck, await request(commands.progress, { checkId }, signal))
    if (result.id !== checkId) throw new ApiError('检测任务不符，请重新查询')
    return result
  },
  async certificate(id) {
    await request(commands.certificate, { id })
  },
}
