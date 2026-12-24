import type { RouteRecordRaw } from 'vue-router'
export const siteSettingsRoutes: RouteRecordRaw[] = [
  {
    path: '/param_setup',
    component: () => import('./SiteSettings.vue'),
    meta: { title: '网站设置', menu: 'param_setup' },
  },
]
