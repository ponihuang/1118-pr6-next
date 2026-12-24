import { z } from 'zod'
import { decode, request, errorText } from '@/shared/api/client'
import { pageParams, parsePage } from '@/shared/api/page'
import {
  groupRow,
  permissionTree,
  normalizeTree,
  membership,
  memberFields,
  type Membership,
  type PermissionTree,
} from './rules'

const app = 'groupauth'
export interface GroupKey {
  uuid: string
  name: string
}
export async function getGroups(page: number, signal: AbortSignal, size: number) {
  return parsePage(
    await request({ app, func: 'getGroupList', ...pageParams(page, size) }, signal),
    groupRow,
  )
}
export async function createGroup(name: string) {
  await request({ app, func: 'groupNew', name: name.trim() })
}
export async function deleteGroup(id: string) {
  await request({ app, func: 'groupDel', id })
}
export async function groupInfo({ uuid, name }: GroupKey, signal: AbortSignal) {
  const data = await request({ app, func: 'getGroupNewInfo', uuid, name }, signal)
  const result = decode(z.object({ name: z.string().optional(), authBar: permissionTree }), data)
  const roster = membership.safeParse(data)
  return {
    tree: normalizeTree(result.authBar),
    members: roster.success ? roster.data : null,
    name: result.name || name,
  }
}
export async function savePermissions(uuid: string, tree: PermissionTree) {
  await request({ app, func: 'groupUpdateMenu', uuid, authBar: normalizeTree(tree) })
}
export async function saveMembers({ uuid, name }: GroupKey, members: Membership, keys: string[]) {
  const addedUsers = memberFields(members, keys)
  const data = await request({ app, func: 'groupUpdateUsers', uuid, name, addedUsers })
  const result = membership.safeParse(data)
  if (result.success) return { members: result.data }
  // 寫入成功但未附名單時，只同步成員，保留其他分頁尚未儲存的權限。
  try {
    const latest = await request({ app, func: 'getGroupNewInfo', uuid, name })
    return { members: decode(membership, latest) }
  } catch (e) {
    // 此時寫入已完成，不能提示使用者再次送出相同的操作。
    return {
      members: { people: members.people, selected: addedUsers.map((person) => person.uuid) },
      refreshError: errorText(e),
    }
  }
}
