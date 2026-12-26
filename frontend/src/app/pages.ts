import type { RouteRecordRaw } from 'vue-router'
import type { FeaturePage, MenuItem } from '@/shared/feature'

export function registerPages(pages: FeaturePage[]) {
  const routes: RouteRecordRaw[] = []
  const menus: MenuItem[] = []
  for (const page of pages) {
    const isMenu = page.kind === 'menu'
    const path = isMenu ? '/' + page.key : page.path
    const menu = isMenu ? page.key : undefined
    routes.push({
      path,
      name: page.kind === 'login' ? 'login' : undefined,
      component: page.component,
      meta: { title: page.title, menu, personal: page.kind === 'personal', pageProps: page.props },
    })
    if (!isMenu) continue
    menus.push({ key: page.key, path, label: page.label ?? page.title, order: page.order })
    for (const detail of page.details ?? []) {
      routes.push({
        path: detail.path,
        component: detail.component,
        meta: { title: detail.title, menu, pageProps: detail.props },
      })
    }
  }
  const paths = new Set<string>()
  for (const route of routes) {
    if (paths.has(route.path)) throw new Error('重复的页面路径 ' + route.path)
    paths.add(route.path)
  }
  return { routes, menus: menus.sort((a, b) => a.order - b.order) }
}

// 只載入功能入口，頁面元件仍由各自的動態 import 延遲載入。
const modules = import.meta.glob<FeaturePage[]>('../features/*/index.ts', {
  eager: true,
  import: 'pages',
})
export const { routes, menus } = registerPages(Object.values(modules).flat())
