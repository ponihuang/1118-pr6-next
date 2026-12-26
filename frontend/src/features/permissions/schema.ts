import { z } from 'zod'
import { command, id, nonEmpty, pageFields } from '@/shared/api/command'

export const groupRow = z.object({ uuid: id, name: z.string().min(1) })
export type Group = z.infer<typeof groupRow>
export const choices = ['0', '1', '2'] as const
export type Level = (typeof choices)[number]
const wireLevel = z
  .union([z.enum(choices), z.literal(0), z.literal(1), z.literal(2)])
  .transform((v) => String(v) as Level)

// 伺服器會用到各節點的識別欄位。完整保存原始樹，但只允許修改 level。
const leaf = z.looseObject({ label: z.string(), level: wireLevel })
const section = z
  .looseObject({
    label: z.string(),
    level: z.union([wireLevel, z.literal('')]).optional(),
    children: z.array(leaf).optional(),
  })
  .refine((row) => row.children?.length || !!row.level, '独立功能须有权限值')
const system = z.looseObject({ label: z.string(), children: z.array(section) })
export const permissionTree = z.array(system)
export type PermissionTree = z.infer<typeof permissionTree>
export type Section = PermissionTree[number]['children'][number]

const member = z.object({ id, username: nonEmpty, uuid: id })

export const membership = z
  .object({ availableMembers: z.array(member), members: z.array(member) })
  .transform(({ availableMembers, members }) => ({
    people: [...availableMembers, ...members],
    selected: members.map((row) => row.uuid),
  }))
  .refine(
    (data) => new Set(data.people.map((row) => row.uuid)).size === data.people.length,
    '成员编号重复',
  )

export type Membership = z.infer<typeof membership>

export const commands = {
  list: command('listGroups', pageFields),
  create: command('createGroup', { name: nonEmpty }),
  remove: command('deleteGroup', { groupId: id }),
  detail: command('getGroup', { groupId: id }),
  saveMenu: command('replacePermissions', { groupId: id, permissions: permissionTree }),
  saveUsers: command('replaceMembers', {
    groupId: id,
    memberIds: z.array(id).refine((ids) => new Set(ids).size === ids.length),
  }),
}
export const groupDetails = z.object({ name: nonEmpty, permissions: permissionTree })
