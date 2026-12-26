function branch(label: string, items: string[], values: string) {
  return {
    label,
    level: '',
    children: items.map((name, i) => ({ label: name, level: values[i], code: i + 1 })),
  }
}
export function initialTree() {
  return [
    {
      label: '主系统',
      id: 1,
      children: [
        branch('帐号与权限', ['帐号管理', '权限管理', '超级密码'], '210'),
        branch('系统设置', ['网站设置', 'IP 白名单', '域名管理'], '221'),
        branch('记录与监控', ['登录日志', '操作日志', '机器人状态'], '111'),
      ],
    },
    { label: '消除系统', id: 2, children: [branch('网站配置', ['活动配置', '游戏配置'], '21')] },
    { label: '会员系统', id: 3, children: [{ label: '会员列表', level: '1', children: [] }] },
  ]
}

export function initialGroups() {
  return ['运营管理组', '客服支援组', '财务审核组', '系统运维组', '稽核唯读组', '自动化服务组'].map(
    (name, i) => ({
      id: String(i + 1),
      uuid: 'group-' + (i + 1),
      name,
      tree: initialTree(),
      assigned: i === 0 ? ['1', '2', '3', '4', '5', '6', '7', '8'] : ['1'],
    }),
  )
}
