import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { useSession } from './session'
import { routes } from './pages'

export const router = createRouter({
  history:
    location.protocol === 'file:' ? createWebHashHistory() : createWebHistory(import.meta.env.BASE_URL),
  routes: [...routes, { path: '/:pathMatch(.*)*', redirect: '/' }],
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
