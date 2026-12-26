import type { FeaturePage } from '@/shared/feature'

export const pages = [
  {
    kind: 'menu',
    key: 'domain_setup',
    order: 10,
    title: '域名管理',
    component: () => import('./DomainPage.vue'),
    props: ({ systems }) => ({ systems }),
  },
] satisfies FeaturePage[]
