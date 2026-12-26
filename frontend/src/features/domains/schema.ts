import { z } from 'zod'
import { command, id } from '@/shared/api/command'
import { validHost } from './model'

const fields = {
  systemId: id,
  usage: z.enum(['frontend', 'backend', 'api']),
  host: z.string().refine(validHost),
}
export const commands = {
  list: command('listDomains', {}),
  create: command('createDomain', fields),
  update: command('updateDomain', { id, ...fields }),
  check: command('checkDomains', {}),
  certificate: command('configureCertificate', { id }),
}
const usage = { frontend: '前台', backend: '后台', api: 'API' } as const
const status = { unchecked: '未检测', ok: '正常', error: '异常' } as const
export const domains = z.array(
  z
    .object({
      ...fields,
      id,
      certificate: z.boolean(),
      checkedAt: z.string().nullish(),
      status: z.enum(['unchecked', 'ok', 'error']),
    })
    .transform((row) => ({
      ...row,
      checkedAt: row.checkedAt ?? undefined,
      usage: usage[row.usage],
      status: status[row.status],
    })),
)
