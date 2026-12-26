import { initialAccounts } from './accounts'
export function sampleLogins() {
  return initialAccounts().map((user, i) => ({
    username: String(user.username),
    ip: String(user.lastIp || '192.0.2.17'),
    createdAt:
      '2026-12-' +
      String(24 - Math.floor(i / 5)).padStart(2, '0') +
      ' ' +
      String(15 - (i % 5)).padStart(2, '0') +
      ':18:05',
  }))
}

export function sampleOperations() {
  const changes = [
    {
      menuId: 'admin_setup',
      menu: '帐号管理',
      action: '2',
      remark: [
        ['管理员帐号', 'kevin.wu'],
        ['启用状态', '停用', '启用', '1'],
      ],
    },
    {
      menuId: 'domain_setup',
      menu: '域名管理',
      action: '1',
      remark: [
        ['域名', 'admin.example.com'],
        ['用途', '后台'],
      ],
    },
    {
      menuId: 'page_setup',
      menu: '权限管理',
      action: '2',
      remark: [
        ['群组', '运营管理组'],
        ['网站设置', '只读', '可操作', '1'],
      ],
    },
    { menuId: 'whiteip_list', menu: 'IP白名单', action: '3', remark: [['IP', '192.0.2.27']] },
    {
      menuId: 'param_setup',
      menu: '网站设置',
      action: '2',
      remark: [
        ['站点', '主站'],
        ['网站状态', '维护中', '启用', '1'],
      ],
    },
  ]
  const rows = sampleLogins().map(({ createdAt, username, ip }, i) => {
    const { remark, ...change } = changes[i % changes.length]!
    return {
      scope: 'main',
      id: String(1032 - i),
      createdAt,
      username,
      ip,
      ...change,
      changes: remark.map(([label, before, after, kind]) => ({ label, before, after, kind })),
    }
  })
  return [{ ...rows[0]!, scope: 'playertag', id: '1033', menu: '风险设置', menuId: 'risk' }, ...rows]
}
