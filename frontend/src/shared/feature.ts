import type { RouteRecordSingleView } from 'vue-router'

export interface MenuItem {
  key: string
  label: string
  path: string
  order: number
}
export interface PageContext {
  username: string
  operatorLevel: string
  forced: boolean
  mobile: boolean
  systems: { uuid: string; name: string }[]
  pages: readonly MenuItem[]
}
interface PageView {
  title: string
  component: NonNullable<RouteRecordSingleView['component']>
  props?: (context: PageContext) => Record<string, unknown>
}

export type FeaturePage = PageView &
  (
    | { kind: 'login'; path: '/login' }
    | { kind: 'personal'; path: `/${string}` }
    | {
        kind: 'menu'
        key: string
        order: number
        label?: string
        // 詳情頁沿用父選單權限，不額外加入側欄和日誌選項。
        details?: (PageView & { path: `/${string}` })[]
      }
  )

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    menu?: string
    personal?: boolean
    pageProps?: PageView['props']
  }
}
