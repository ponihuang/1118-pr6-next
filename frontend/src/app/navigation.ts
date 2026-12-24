import { z } from 'zod'
import { decode, ApiError, request } from '@/shared/api/client'
import { identifier } from '@/shared/api/page'

const systemSchema = z.object({
  uuid: identifier,
  name: z.string(),
  english_name: z.string().nullish(),
  index_url: z.string().nullish(),
})
const nodeSchema = z.object({ url: z.string(), level: z.unknown().optional() })
const menuSchema = z.object({
  sidebar: z.array(
    z.object({
      children: z.array(nodeSchema).nullish(),
    }),
  ),
})
export type System = z.infer<typeof systemSchema>
export type Access = 'hidden' | 'read' | 'write'
export const menus = [
  { key: 'domain_setup', label: '域名管理' },
  { key: 'admin_setup', label: '帐号管理' },
  { key: 'page_setup', label: '权限管理' },
  { key: 'modify_super_password', label: '超级密码' },
  { key: 'param_setup', label: '网站设置' },
  { key: 'whiteip_list', label: 'IP白名单' },
  { key: 'login_info', label: '登录日志' },
  { key: 'operationLog', label: '操作日志' },
  { key: 'robot_connect_status', label: '机器人状态' },
] as const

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

export async function getNavigation(signal: AbortSignal) {
  const data = await request({ app: 'sidemenu', func: 'systemReadList' }, signal)
  const systems = decode(z.array(systemSchema), data)
  const current = activeSystem(systems, import.meta.env.VITE_SYSTEM_UUID)
  const menu = await request(
    { app: 'sidemenu', func: 'systemReadOne', uuid: current.uuid, name: current.name },
    signal,
  )
  return { systems, access: accessByPath(menu) }
}
