import type { FeaturePage } from '@/shared/feature'

export const pages = [
  {
    kind: 'menu',
    key: 'whiteip_list',
    order: 60,
    title: 'IP白名单',
    component: () => import('./WhitelistPage.vue'),
  },
] satisfies FeaturePage[]
