import type { FeaturePage } from '@/shared/feature'

export const pages = [
  { kind: 'login', path: '/login', title: '登录', component: () => import('./LoginPage.vue') },
  { kind: 'personal', path: '/', title: '首页', component: () => import('./DashboardPage.vue') },
  {
    kind: 'personal',
    path: '/change_password',
    title: '修改密码',
    component: () => import('./PasswordPage.vue'),
    props: ({ forced }) => ({ forced }),
  },
  {
    kind: 'menu',
    key: 'modify_super_password',
    order: 40,
    title: '超级密码',
    component: () => import('./PasswordPage.vue'),
    props: () => ({ superMode: true }),
  },
] satisfies FeaturePage[]
