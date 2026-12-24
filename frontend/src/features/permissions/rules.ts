import { z } from 'zod'
import { identifier } from '@/shared/api/page'

export const groupRow = z.object({ id: identifier, uuid: identifier, name: z.string().min(1) })
export type Group = z.infer<typeof groupRow>
export const choices = ['0', '1', '2'] as const
export type Level = (typeof choices)[number]
export const levelLabels: Record<Level, string> = { '0': '禁用', '1': '唯读', '2': '可操作' }
const wireLevel = z
  .union([z.enum(choices), z.literal(0), z.literal(1), z.literal(2)])
  .transform((v) => String(v) as Level)

// 伺服器會用到各節點的識別欄位。完整保存原始樹，但只允許修改 level。
const leaf = z.looseObject({ label: z.string(), level: wireLevel })
const section = z
  .looseObject({
    label: z.string(),
    level: z.union([wireLevel, z.literal('')]).nullish(),
    children: z.array(leaf).nullish(),
  })
  .refine((row) => row.children?.length || !!row.level, '独立功能须有权限值')
const system = z.looseObject({ label: z.string(), children: z.array(section) })
export const permissionTree = z.array(system)
export type PermissionTree = z.infer<typeof permissionTree>
export type Section = PermissionTree[number]['children'][number]

export function sectionLevel(parent: Section): Level | '' {
  const first = parent.children?.[0]
  if (!first) return parent.level ?? ''
  return parent.children?.every((child) => child.level === first.level) ? first.level : ''
}

export function changeLevel(parent: Section, level: Level, index?: number): Section {
  const children = parent.children?.map((child, i) =>
    index === undefined || index === i ? { ...child, level } : child,
  )
  const next = { ...parent, level, children }
  return { ...next, level: sectionLevel(next) }
}

export function normalizeTree(tree: PermissionTree): PermissionTree {
  return tree.map((tab) => ({
    ...tab,
    children: tab.children.map((row) => ({ ...row, level: sectionLevel(row) })),
  }))
}

const member = z
  .object({
    id: identifier,
    username: z.string().nullish(),
    user_name: z.string().nullish(),
    uuid: identifier.nullish(),
    user_uuid: identifier.nullish(),
  })
  .transform((item, ctx) => {
    const username = item.username || item.user_name
    const uuid = item.uuid || item.user_uuid
    if (!uuid || !username) {
      ctx.addIssue({ code: 'custom', message: '成员信息缺失' })
      return z.NEVER
    }
    return { id: item.id, username, uuid }
  })

export const membership = z
  .object({ allowedListUserData: z.array(member), addedUsers: z.array(member) })
  .transform(({ allowedListUserData, addedUsers }) => ({
    people: [...allowedListUserData, ...addedUsers],
    selected: addedUsers.map((row) => row.uuid),
  }))
  .refine(
    (data) => new Set(data.people.map((row) => row.uuid)).size === data.people.length,
    '成员编号重复',
  )

export type Membership = z.infer<typeof membership>

export function memberFields(data: Membership, keys: string[]) {
  const chosen = new Set(keys)
  const selected = data.people.filter((user) => chosen.has(user.uuid))
  if (selected.length !== chosen.size) throw new Error('Unknown member')
  return selected.map(({ username, uuid }) => ({ username, uuid }))
}
