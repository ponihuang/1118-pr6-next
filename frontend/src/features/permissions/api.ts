import { decode, request, errorText } from '@/shared/api/client'
import { pageParams, parsePage } from '@/shared/api/page'
import { normalizeTree, memberFields } from './model'
import {
  commands,
  groupRow,
  groupDetails,
  membership,
  type Membership,
  type PermissionTree,
} from './schema'

export interface GroupKey {
  uuid: string
  name: string
}
export async function getGroups(page: number, signal: AbortSignal, size: number) {
  return parsePage(await request(commands.list, { ...pageParams(page, size) }, signal), groupRow)
}
export async function createGroup(name: string) {
  await request(commands.create, { name: name.trim() })
}
export async function deleteGroup(id: string) {
  await request(commands.remove, { groupId: id })
}
export async function groupInfo({ uuid, name }: GroupKey, signal: AbortSignal) {
  const data = await request(commands.detail, { groupId: uuid }, signal)
  const result = decode(groupDetails, data)
  const roster = membership.safeParse(data)
  return {
    tree: normalizeTree(result.permissions),
    members: roster.success ? roster.data : null,
    name: result.name || name,
  }
}
export async function savePermissions(uuid: string, tree: PermissionTree) {
  await request(commands.saveMenu, { groupId: uuid, permissions: normalizeTree(tree) })
}
export async function saveMembers({ uuid }: GroupKey, members: Membership, keys: string[]) {
  const memberIds = memberFields(members, keys)
  const data = await request(commands.saveUsers, { groupId: uuid, memberIds })
  const result = membership.safeParse(data)
  if (result.success) return { members: result.data }
  // 寫入成功但未附名單時，只同步成員，保留其他分頁尚未儲存的權限。
  try {
    const latest = await request(commands.detail, { groupId: uuid })
    return { members: decode(membership, latest) }
  } catch (e) {
    // 此時寫入已完成，不能提示使用者再次送出相同的操作。
    return {
      members: { people: members.people, selected: memberIds },
      refreshError: errorText(e),
    }
  }
}
