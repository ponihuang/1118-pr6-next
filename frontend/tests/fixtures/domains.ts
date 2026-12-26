import type { components } from '@/shared/api/openapi'
export function initialDomains(): components['schemas']['Domain'][] {
  return [
    {
      id: '1',
      systemId: 'main',
      usage: 'backend',
      host: 'admin.example.com',
      certificate: true,
      status: 'ok',
      checkedAt: '2026-12-24 12:28:00',
    },
    {
      id: '2',
      systemId: 'main',
      usage: 'api',
      host: 'api.example.com:8443',
      certificate: true,
      status: 'ok',
      checkedAt: '2026-12-24 12:28:00',
    },
    {
      id: '3',
      systemId: 'elim',
      usage: 'frontend',
      host: '*.play.example.com',
      certificate: false,
      status: 'unchecked',
    },
    {
      id: '4',
      systemId: 'member',
      usage: 'frontend',
      host: 'member.example.com',
      certificate: true,
      status: 'unchecked',
    },
  ]
}
