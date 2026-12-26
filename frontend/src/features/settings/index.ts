import type { FeaturePage } from '@/shared/feature'

export const pages = [
  {
    kind: 'menu',
    key: 'param_setup',
    order: 50,
    title: '网站设置',
    component: () => import('./SiteSettings.vue'),
  },
] satisfies FeaturePage[]
