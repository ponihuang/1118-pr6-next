import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { accountRoutes } from '@/features/accounts'
import { permissionRoutes } from '@/features/permissions'
import { identityRoutes } from '@/features/identity'
import { siteSettingsRoutes } from '@/features/settings'
import { ipRoutes } from '@/features/whitelist'
import { monitorRoutes } from '@/features/monitoring'
import { infrastructureRoutes } from '@/features/infrastructure'
import { useSession } from './session'

declare module 'vue-router' {
  interface RouteMeta {
    context?: 'account' | 'password' | 'systems' | 'logs'
    menu?: string
    personal?: boolean
    title?: string
  }
}

export const router = createRouter({
  history:
    location.protocol === 'file:' ? createWebHashHistory() : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...identityRoutes,
    ...accountRoutes,
    ...permissionRoutes,
    ...siteSettingsRoutes,
    ...ipRoutes,
    ...monitorRoutes,
    ...infrastructureRoutes,
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
router.beforeResolve(async (to) => {
  if (to.name === 'login') return
  const session = useSession()
  if (!(await session.check())) return false
  if (session.ready && session.forced && to.path !== '/change_password') return '/change_password'
})
router.afterEach((to, _, failure) => {
  if (!failure) document.title = String(to.meta.title ?? '首页') + '｜PR6系统管理后台'
})
