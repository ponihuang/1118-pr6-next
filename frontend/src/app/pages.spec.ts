import { expect, it } from 'vitest'
import { menus, routes, registerPages } from './pages'
import { accessByPath } from './navigation'

it('側欄、權限與日誌共用功能代碼，詳細頁繼承群組權限', () => {
  const keys = menus.map((item) => item.key)
  expect(new Set(keys).size).toBe(keys.length)
  expect(menus[0]?.key).toBe('domain_setup')
  expect(routes.filter((route) => route.meta?.menu === 'page_setup').map((route) => route.path)).toEqual(
    ['/page_setup', '/page_setup_content'],
  )
  expect(keys).not.toContain('page_setup_content')
  const children = menus.map((item) => ({ url: item.path, level: '2' }))
  const access = accessByPath({ sidebar: [{ children }] })
  for (const route of routes) {
    if (route.name === 'login' || route.meta?.personal) continue
    expect(access[String(route.meta?.menu)]).toBe('write')
  }
})

it('相同的頁面路徑不可重複註冊', () => {
  const page = { kind: 'menu', key: 'same', title: '测试', order: 1, component: {} } as const
  expect(() => registerPages([page, page])).toThrow('重复的页面路径')
})
