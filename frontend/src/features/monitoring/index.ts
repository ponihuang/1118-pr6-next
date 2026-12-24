import type { RouteRecordRaw } from 'vue-router'
export const monitorRoutes: RouteRecordRaw[] = [
  {
    path: '/login_info',
    component: () => import('./LoginLogPage.vue'),
    meta: { title: '登入日志', menu: 'login_info' },
  },
  {
    path: '/operationLog',
    component: () => import('./LogPage.vue'),
    meta: { title: '操作日志', context: 'logs', menu: 'operationLog' },
  },
  {
    path: '/robot_connect_status',
    component: () => import('./RobotStatus.vue'),
    meta: { title: '机器人状态', menu: 'robot_connect_status' },
  },
]
