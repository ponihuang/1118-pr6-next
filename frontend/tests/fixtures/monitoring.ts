import { initialAccounts } from './accounts'
export function sampleLogins() {
  return initialAccounts().map((user, i) => ({
    create_name: String(user.username),
    client_ip: String(user.last_ip || '192.0.2.17'),
    create_date:
      '2026-12-' +
      String(24 - Math.floor(i / 5)).padStart(2, '0') +
      ' ' +
      String(15 - (i % 5)).padStart(2, '0') +
      ':18:05',
    action: '登录',
  }))
}

export function sampleOperations() {
  const changes = [
    {
      menu_id: 'admin_setup',
      menu: '帐号管理',
      action: '2',
      remark: [
        ['管理员帐号', 'kevin.wu'],
        ['启用状态', '停用', '启用', '1'],
      ],
    },
    {
      menu_id: 'domain_setup',
      menu: '域名管理',
      action: '1',
      remark: [
        ['域名', 'admin.example.com'],
        ['用途', '后台'],
      ],
    },
    {
      menu_id: 'page_setup',
      menu: '权限管理',
      action: '2',
      remark: [
        ['群组', '运营管理组'],
        ['网站设置', '只读', '可操作', '1'],
      ],
    },
    { menu_id: 'whiteip_list', menu: 'IP白名单', action: '3', remark: [['IP', '192.0.2.27']] },
    {
      menu_id: 'param_setup',
      menu: '网站设置',
      action: '2',
      remark: [
        ['站点', '主站'],
        ['网站状态', '维护中', '启用', '1'],
      ],
    },
  ]
  const rows = sampleLogins().map(({ create_date, create_name, client_ip }, i) => ({
    mod: 'sys',
    id: String(1032 - i),
    create_date,
    create_name,
    ip: client_ip,
    ...changes[i % changes.length]!,
  }))
  return [{ ...rows[0]!, mod: 'playertag', id: '1033', menu: '风险设置', menu_id: 'risk' }, ...rows]
}
