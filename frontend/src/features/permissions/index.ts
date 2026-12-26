import type { FeaturePage } from '@/shared/feature'

export const pages = [
  {
    kind: 'menu',
    key: 'page_setup',
    order: 30,
    title: '权限管理',
    component: () => import('./GroupList.vue'),
    details: [
      {
        path: '/page_setup_content',
        title: '群组权限',
        component: () => import('./PermissionEditor.vue'),
      },
    ],
  },
] satisfies FeaturePage[]
