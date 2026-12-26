import type { Level, Section, PermissionTree, Membership } from './schema'
export const levelLabels: Record<Level, string> = { '0': '禁用', '1': '唯读', '2': '可操作' }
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

export function memberFields(data: Membership, keys: string[]) {
  const chosen = new Set(keys)
  const selected = data.people.filter((user) => chosen.has(user.uuid))
  if (selected.length !== chosen.size) throw new Error('Unknown member')
  return selected.map(({ username, uuid }) => ({ username, uuid }))
}
