import type { RouteRecordRaw } from 'vue-router'

export { bindingService } from './binding'
export const accountRoutes: RouteRecordRaw[] = [
  {
    path: '/admin_setup',
    component: () => import('./AccountList.vue'),
    meta: { title: '帐号管理', context: 'account', menu: 'admin_setup' },
  },
]
