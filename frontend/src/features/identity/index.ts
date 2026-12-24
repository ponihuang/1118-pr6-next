import type { RouteRecordRaw } from 'vue-router'
export const identityRoutes: RouteRecordRaw[] = [
  { path: '/login', name: 'login', component: () => import('./LoginPage.vue'), meta: { title: '登录' } },
  { path: '/', component: () => import('./DashboardPage.vue'), meta: { title: '首页', personal: true } },
  {
    path: '/change_password',
    component: () => import('./PasswordPage.vue'),
    meta: { title: '修改密码', context: 'password', personal: true },
  },
  {
    path: '/modify_super_password',
    component: () => import('./PasswordPage.vue'),
    props: { superMode: true },
    meta: { title: '超级密码', menu: 'modify_super_password' },
  },
]
