import type { FeaturePage } from '@/shared/feature'
export { bindingService } from './binding'

export const pages = [
  {
    kind: 'menu',
    key: 'admin_setup',
    order: 20,
    title: '帐号管理',
    component: () => import('./AccountList.vue'),
    props: ({ username, operatorLevel }) => ({ username, operatorLevel }),
  },
] satisfies FeaturePage[]
