import type { FeaturePage } from '@/shared/feature'

export const pages = [
  {
    kind: 'menu',
    key: 'login_info',
    order: 70,
    label: '登录日志',
    title: '登入日志',
    component: () => import('./LoginLogPage.vue'),
  },
  {
    kind: 'menu',
    key: 'operationLog',
    order: 80,
    title: '操作日志',
    component: () => import('./LogPage.vue'),
    props: ({ pages, mobile }) => ({ pages, mobile }),
  },
  {
    kind: 'menu',
    key: 'robot_connect_status',
    order: 90,
    title: '机器人状态',
    component: () => import('./RobotStatus.vue'),
  },
] satisfies FeaturePage[]
