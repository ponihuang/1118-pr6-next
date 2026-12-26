import { z } from 'zod'
import { command, nonEmpty, pageFields } from '@/shared/api/command'
import { identifier } from '@/shared/api/page'

export const groupRow = z.object({ id: identifier, uuid: identifier, name: z.string().min(1) })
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
    level: z.union([wireLevel, z.literal('')]).nullish(),
    children: z.array(leaf).nullish(),
  })
  .refine((row) => row.children?.length || !!row.level, '独立功能须有权限值')
const system = z.looseObject({ label: z.string(), children: z.array(section) })
export const permissionTree = z.array(system)
export type PermissionTree = z.infer<typeof permissionTree>
export type Section = PermissionTree[number]['children'][number]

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

const target = { uuid: nonEmpty, name: z.string() }
export const commands = {
  list: command('groupauth', 'getGroupList', pageFields),
  create: command('groupauth', 'groupNew', { name: nonEmpty }),
  remove: command('groupauth', 'groupDel', { id: nonEmpty }),
  detail: command('groupauth', 'getGroupNewInfo', target),
  saveMenu: command('groupauth', 'groupUpdateMenu', { uuid: nonEmpty, authBar: permissionTree }),
  saveUsers: command('groupauth', 'groupUpdateUsers', {
    ...target,
    addedUsers: z.array(z.strictObject({ username: nonEmpty, uuid: nonEmpty })),
  }),
}
export const groupDetails = z.object({ name: z.string().optional(), authBar: permissionTree })
