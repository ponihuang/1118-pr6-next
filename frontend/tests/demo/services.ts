import type { Infrastructure, Domain } from '@/features/infrastructure'

export function createInfrastructure(): Infrastructure {
  const rows: Domain[] = [
    {
      id: '1',
      systemId: 'main',
      usage: '后台',
      host: 'admin.example.com',
      certificate: true,
      status: '正常',
      checkedAt: '2026-12-24 12:28:00',
    },
    {
      id: '2',
      systemId: 'main',
      usage: 'API',
      host: 'api.example.com:8443',
      certificate: true,
      status: '正常',
      checkedAt: '2026-12-24 12:28:00',
    },
    {
      id: '3',
      systemId: 'elim',
      usage: '前台',
      host: '*.play.example.com',
      certificate: false,
      status: '未检测',
    },
    {
      id: '4',
      systemId: 'member',
      usage: '前台',
      host: 'member.example.com',
      certificate: true,
      status: '未检测',
    },
  ]
  return {
    async domains() {
      return structuredClone(rows)
    },
    async save(value) {
      const current = rows.find((row) => row.id === value.id)
      if (!current)
        rows.unshift({ ...value, id: crypto.randomUUID(), certificate: false, status: '未检测' })
      else
        Object.assign(current, value, {
          certificate: current.host === value.host && current.certificate,
          status: '未检测',
          checkedAt: undefined,
        })
    },
    async check() {
      for (const row of rows) {
        row.status = '正常'
        row.checkedAt = new Date().toLocaleString('zh-CN', { hour12: false })
      }
    },
    async certificate(id) {
      const row = rows.find((item) => item.id === id)
      if (row) row.certificate = true
    },
  }
}
