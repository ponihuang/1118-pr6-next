import { decode, ApiError } from '@/shared/api/client'
import { menuSchema, type System } from './schema'
import { menus } from './pages'

export type Access = 'hidden' | 'read' | 'write'
export function accessByPath(input: unknown) {
  const { sidebar } = decode(menuSchema, input)
  const result: Record<string, Access> = {}
  for (const section of sidebar) {
    for (const child of section.children ?? []) {
      const key = child.url.replace(/^\//, '')
      if (!menus.some((menu) => menu.key === key)) continue
      // 選單未帶 level 時僅供查閱。只有明確授予可操作時才顯示寫入入口。
      const level = child.level
      result[key] =
        level === '2' || level === 2
          ? 'write'
          : level === undefined || level === '1' || level === 1
            ? 'read'
            : 'hidden'
    }
  }
  return result
}

export function activeSystem(systems: System[], uuid?: string) {
  const matches = systems.filter((system) =>
    uuid
      ? system.uuid === uuid
      : system.english_name === 'system_setting' ||
        /(^|\/)system_setting(\/|$)/.test(system.index_url ?? ''),
  )
  if (matches.length !== 1) throw new ApiError('无法识别主系统，请检查系统权限或配置 VITE_SYSTEM_UUID')
  return matches[0]!
}

export function systemUrl(system: System) {
  if (location.protocol === 'file:') return system.english_name === 'system_setting' ? '#/' : null
  if (!system.index_url?.startsWith('/') || system.index_url.startsWith('//')) return null
  const target = new URL('..' + system.index_url, location.href)
  if (target.origin !== location.origin) return null
  target.searchParams.set('id', system.uuid)
  target.searchParams.set('name', system.name)
  target.searchParams.set('ename', system.english_name ?? '')
  return target.href
}
