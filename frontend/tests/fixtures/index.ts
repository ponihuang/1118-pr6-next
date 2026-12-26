import { initialAccounts } from './accounts'
import { initialGroups, initialTree } from './permissions'
import { sampleLogins, sampleOperations } from './monitoring'
import type { Wire } from './types'

export function createFixture() {
  const users = initialAccounts()
  const logins = sampleLogins()
  const operations = sampleOperations()
  const groups = initialGroups()
  const people = users.map((user, i) => ({ id: user.id, username: user.username, uuid: String(i + 1) }))
  const state = {
    calls: [] as Wire[],
    users,
    groups,
    failOnce: '',
    readOnly: false,
    hideAccounts: false,
    noMemberBody: false,
    invalidList: false,
    forced: false,
    front: '0',
    zone: '2',
    zoneLocked: false,
    configured: true,
    enabled: '1',
    majorError: '',
    sites: 1,
    ips: Array.from({ length: 30 }, (_, i) => ({
      id: String(i + 1),
      ip_address: '192.0.2.' + (i + 1),
      create_name: 'alex.chen',
      edit_name: i % 3 ? 'mia.lin' : '',
      open: i % 4 ? '1' : '0',
      deleted: i >= 27,
    })),
  }

  function respond(field: string) {
    const payload = JSON.parse(field.startsWith('{') ? field : decodeURIComponent(field))
    const cmd: Wire = payload.data
    const key = cmd.app + '.' + cmd.func
    const fail = (msg: string) => ({ result: '0', error: [msg, '0'] })
    const ok = (data: unknown = {}) => ({ result: '1', data })
    if (cmd.mod !== 'sys' || (key === 'login.connect') !== field.startsWith('{'))
      return fail('请求格式错误')
    const snapshot = { ...cmd }
    for (const field of ['pasw', 'secret', 'new_pasw', 'supw', 'new_supw', 'robotkey'])
      delete snapshot[field]
    state.calls.push(snapshot)
    if (key === state.failOnce) {
      state.failOnce = ''
      return fail('测试保存失败')
    }
    const list = (rows: Wire[]) => {
      const start = (Number(cmd.page) - 1) * Number(cmd.rows)
      return ok({
        totalColumns: String(rows.length),
        pageData: rows.slice(start, start + Number(cmd.rows)),
      })
    }
    const level = state.readOnly ? '1' : '2'
    switch (key) {
      case 'login.ip':
        return ok('192.0.2.12')
      case 'login.login':
        return ok({
          token: crypto.randomUUID(),
          level: '9999',
          change_password: state.forced ? '请修改密码' : 'pass',
        })
      case 'report.list':
        return ok({ major_error: state.majorError })
      case 'admin.pwdEdit':
      case 'admin.supwEdit':
        return ok()
      case 'paramsetup.bkdReadParamList':
        return ok(
          Array.from({ length: state.sites }, (_, i) => ({
            name: i ? '分站 ' + i : '主站',
            is_disable: i ? '1' : state.front,
          })),
        )
      case 'paramsetup.bkdUpdateParamList':
        state.front = String(cmd.req_disable)
        return ok()
      case 'sitesetting.read':
        return ok({
          time_zone: state.zone,
          edit_date: state.zoneLocked ? '2026-12-24' : '',
          robotkey: state.configured ? '••••' : '',
        })
      case 'sitesetting.edit':
        state.zone = String(cmd.time_zone)
        state.zoneLocked = true
        if (cmd.robotkey) state.configured = true
        return ok()
      case 'ipset.switchstat':
        return ok(state.enabled)
      case 'ipset.switch':
        state.enabled = String(cmd.stat)
        return ok()
      case 'ipset.list':
        return ok(
          state.ips.filter(
            (row) => row.deleted === (cmd.type === '1') && (cmd.open === '2' || cmd.open === row.open),
          ),
        )
      case 'ipset.edit': {
        const row = state.ips.find((r) => r.id === cmd.id)
        if (!row) return fail('IP 不存在')
        row.open = String(cmd.open)
        return ok()
      }
      case 'ipset.create': {
        if (state.ips.some((row) => !row.deleted && row.ip_address === cmd.ip)) return fail('重复的 IP')
        state.ips.unshift({
          id: String(state.ips.length + 1),
          ip_address: String(cmd.ip),
          open: '1',
          deleted: false,
          create_name: 'alex.chen',
          edit_name: '',
        })
        return ok()
      }
      case 'ipset.multidel': {
        const ids = cmd.list as string[]
        for (const row of state.ips) if (ids.includes(row.id)) row.deleted = true
        return ok()
      }
      case 'login.log':
        return list(logins)
      case 'action_log.list': {
        const q = cmd.list as Wire
        const filtered = operations.filter(
          (row) =>
            row.mod === cmd.mod &&
            (!q.area_start || row.create_date >= String(q.area_start)) &&
            (!q.area_end || row.create_date <= String(q.area_end)) &&
            (!q.create_name || row.create_name === q.create_name) &&
            (!q.ip || row.ip === q.ip) &&
            (!q.menu_id || row.menu_id === q.menu_id) &&
            (!q.action || row.action === q.action),
        )
        const start = Number(q.offset)
        return ok({
          list: filtered.slice(start, start + Number(q.limit)),
          total: String(filtered.length),
        })
      }
      case 'admin.status':
        return ok([
          { username: 'audit_bot', name: '审核机器人', status: '1' },
          { username: 'pay_bot', name: '充值机器人', status: '0' },
          { username: 'notify_bot', name: '通知机器人', status: '1' },
        ])
      case 'login.connect':
      case 'login.logout':
        return ok()
      case 'login.time':
        return ok({ zone: '本机', unixtime: 1798086600 })
      case 'sidemenu.systemReadList':
        return ok([
          {
            uuid: 'main',
            name: '系统设置',
            english_name: 'system_setting',
            index_url: '/system_setting/',
          },
          { uuid: 'elim', name: '消除系统' },
          { uuid: 'member', name: '会员系统' },
        ])
      case 'sidemenu.systemReadOne':
        return ok({
          sidebar: [
            {
              english_name: 'system_setting',
              children: [
                { url: 'admin_setup', level: state.hideAccounts ? '0' : level },
                { url: 'page_setup', level },
                ...[
                  'modify_super_password',
                  'param_setup',
                  'whiteip_list',
                  'login_info',
                  'robot_connect_status',
                  'operationLog',
                  'domain_setup',
                ].map((url) => ({ url, level })),
              ],
            },
          ],
        })
      case 'admin.pageList':
        if (state.invalidList) return ok({ pageData: null })
        return list(users)
      case 'admin.edit': {
        const user = users.find((user) => user.id === cmd.id)
        if (!user) return fail('请刷新帐号清单')
        Object.assign(user, snapshot)
        return ok()
      }
      case 'admin.new':
        if (!cmd.pasw || !cmd.username) return fail('请填写帐号密码')
        if (users.some((u) => u.username === cmd.username)) return fail('帐号已存在')
        users.unshift({
          ...snapshot,
          id: String(1000 + users.length),
          is_disable: '0',
          otp_disable: '1',
        })
        return ok()
      case 'admin.del': {
        const i = users.findIndex((row) => row.id === cmd.id)
        if (i < 0) return fail('帐号不存在')
        users.splice(i, 1)
        return ok()
      }
      case 'groupauth.getGroupList':
        return list(groups.map(({ id, name, uuid }) => ({ id, name, uuid })))
      case 'groupauth.groupNew': {
        const id = String(1 + groups.length)
        groups.push({
          id,
          name: String(cmd.name),
          uuid: 'group-' + id,
          tree: initialTree(),
          assigned: [],
        })
        return ok()
      }
      case 'groupauth.groupDel': {
        const i = groups.findIndex((group) => group.id === cmd.id)
        if (i < 0) return fail('群组不存在')
        groups.splice(i, 1)
        return ok()
      }
    }
    const group = groups.find((item) => item.uuid === cmd.uuid)
    if (!group) return fail('群组不存在')
    const info = () => ({
      name: group.name,
      authBar: group.tree,
      allowedListUserData: people.filter((person) => !group.assigned.includes(person.uuid)),
      addedUsers: people
        .filter((person) => group.assigned.includes(person.uuid))
        .map((person) => ({ id: person.id, user_uuid: person.uuid, user_name: person.username })),
    })
    switch (key) {
      case 'groupauth.getGroupNewInfo':
        return ok(info())
      case 'groupauth.groupUpdateMenu':
        group.tree = cmd.authBar as typeof group.tree
        return ok()
      case 'groupauth.groupUpdateUsers':
        group.assigned = (cmd.addedUsers as { uuid: string }[]).map((person) => person.uuid)
        return ok(state.noMemberBody ? {} : info())
      default:
        return fail('未定义接口')
    }
  }
  return { state, respond }
}
