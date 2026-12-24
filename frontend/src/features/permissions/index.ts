import type { RouteRecordRaw } from 'vue-router'

export const permissionRoutes: RouteRecordRaw[] = [
  {
    path: '/page_setup',
    component: () => import('./GroupList.vue'),
    meta: { title: '权限管理', menu: 'page_setup' },
  },
  {
    path: '/page_setup_content',
    component: () => import('./PermissionEditor.vue'),
    meta: { title: '群组权限', menu: 'page_setup' },
  },
]
