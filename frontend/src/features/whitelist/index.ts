import type { RouteRecordRaw } from 'vue-router'
export const ipRoutes: RouteRecordRaw[] = [
  {
    path: '/whiteip_list',
    component: () => import('./WhitelistPage.vue'),
    meta: { title: 'IP白名单', menu: 'whiteip_list' },
  },
]
