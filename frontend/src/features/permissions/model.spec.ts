import { it, expect } from 'vitest'
import { changeLevel, normalizeTree, memberFields, sectionLevel } from './model'
import { permissionTree, membership, type Section } from './schema'

const parent: Section = {
  label: '系统设置',
  menu_id: 8,
  children: [
    { label: '甲', level: '1', code: 10 },
    { label: '乙', level: '0', code: 21 },
  ],
}
it('父項同步子項，混合狀態不能覆蓋原來的各項設定', () => {
  expect(sectionLevel(parent)).toBe('')
  const all = changeLevel(parent, '2')
  expect(all.children?.map((x) => x.level)).toEqual(['2', '2'])
  const changed = changeLevel(all, '0', 1)
  expect(changed.level).toBe('')
  expect(changed.children?.[0]).toMatchObject({ code: 10, level: '2' })
  expect(changeLevel(changed, '0', 0).level).toBe('0')
  expect(parent.children?.[0]?.level).toBe('1')
})
it('保留伺服器原始節點欄位，接受沒有子項的功能', () => {
  const data = [{ label: '主系统', uuid: 'main', children: [parent, { label: '独立', level: 2 }] }]
  const tab = normalizeTree(permissionTree.parse(data))[0]!
  expect(tab.uuid).toBe('main')
  expect(tab.children[0]?.menu_id).toBe(8)
  expect(tab.children[1]?.level).toBe('2')
  expect(changeLevel(tab.children[1]!, '1').level).toBe('1')
  expect(() =>
    permissionTree.parse([{ label: 'test', children: [{ label: '独立', level: '3' }] }]),
  ).toThrow()
})
it('候選及已加入名單的兩種欄位統一為 uuid，提交不帶 id', () => {
  const given = {
    allowedListUserData: [{ id: 1, username: 'a', uuid: 'first' }],
    addedUsers: [{ id: '2', user_name: 'b', user_uuid: 'second' }],
  }
  const data = membership.parse(given)
  expect(data.selected).toEqual(['second'])
  expect(memberFields(data, ['first'])).toEqual([{ username: 'a', uuid: 'first' }])
  expect(memberFields(data, [])).toEqual([])
  expect(() => memberFields(data, ['unknown'])).toThrow()
  expect(() => membership.parse({ ...given, addedUsers: given.allowedListUserData })).toThrow()
})
