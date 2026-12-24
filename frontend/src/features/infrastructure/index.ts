import type { RouteRecordRaw } from 'vue-router'
export { infrastructure, type Domain, type Infrastructure } from './model'
export const infrastructureRoutes: RouteRecordRaw[] = [
  {
    path: '/domain_setup',
    component: () => import('./DomainPage.vue'),
    meta: { title: '域名管理', context: 'systems', menu: 'domain_setup' },
  },
]
