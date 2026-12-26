import { initialAccounts } from './accounts'
import { initialGroups, initialTree } from './permissions'
import { initialDomains } from './domains'
import { sampleLogins, sampleOperations } from './monitoring'
import type { Wire } from './types'
import { endpoints } from '@/shared/api/endpoints'
import type { components } from '@/shared/api/openapi'

type Operation = keyof typeof endpoints
type Result = { status: number; body?: { data: unknown } | { error: { code: string; message: string } } }
const ok = (data: unknown, status = 200): Result => ({ status, body: { data } })
const done = (): Result => ({ status: 204 })
const fail = (message: string, status = 422, code = 'INVALID_INPUT'): Result => ({
  status,
  body: { error: { code, message } },
})
const routes = (Object.keys(endpoints) as Operation[]).map((operation) => {
  const { method, path } = endpoints[operation]
  const pattern = new RegExp('^' + path.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)') + '$')
  return { operation, method, pattern }
})

export function createFixture() {
  const domains = initialDomains()
  const users = initialAccounts()
  const logins = sampleLogins()
  const operations = sampleOperations()
  const groups = initialGroups()
  const people = users.map((user, i) => ({ id: user.id, username: user.username, uuid: String(i + 1) }))
  const state = {
    calls: [] as (Wire & { operation: Operation })[],
    domains,
    qrImage: '/__test__/qr',
    signedIn: true,
    username: 'alex.chen',
    users,
    groups,
    failOnce: '' as Operation | '',
    readOnly: false,
    hideAccounts: false,
    noMemberBody: false,
    invalidList: false,
    forced: false,
    front: false,
    zone: '2',
    zoneLocked: false,
    configured: true,
    enabled: true,
    majorError: '',
    sites: 1,
    ips: Array.from({ length: 30 }, (_, i) => ({
      id: String(i + 1),
      ip: '192.0.2.' + (i + 1),
      createdBy: 'alex.chen',
      updatedBy: i % 3 ? 'mia.lin' : '',
      enabled: i % 4 !== 0,
      deleted: i >= 27,
    })),
  }

  function respond(method: string, uri: string, body?: Wire): Result {
    const url = new URL(uri, 'http://localhost')
    const path = url.pathname.replace(/^\/api\/v1(?=\/)/, '')
    const route = routes.find((item) => item.method === method.toUpperCase() && item.pattern.test(path))
    if (!route) return fail('没有此接口', 404, 'NOT_FOUND')
    const { operation, pattern } = route
    const args: Wire = { ...body, ...pattern.exec(path)?.groups }
    for (const [name, val] of url.searchParams) {
      args[name] = ['page', 'pageSize'].includes(name)
        ? Number(val)
        : ['enabled', 'deleted'].includes(name)
          ? val === 'true'
          : val
    }
    const snapshot = { ...args }
    for (const key of Object.keys(snapshot))
      if (/password|otp$|robotKey/i.test(key)) delete snapshot[key]
    state.calls.push({ ...snapshot, operation })
    if (operation === state.failOnce) {
      state.failOnce = ''
      return operation === 'getSession' ? fail('请重新登录', 401, 'UNAUTHORIZED') : fail('测试保存失败')
    }
    if (!endpoints[operation].public && !state.signedIn) return fail('请重新登录', 401, 'UNAUTHORIZED')
    const page = (rows: unknown[]) => {
      const start = (Number(args.page) - 1) * Number(args.pageSize)
      return ok({ total: rows.length, items: rows.slice(start, start + Number(args.pageSize)) })
    }
    const level = state.readOnly ? '1' : '2'
    const session = () =>
      ok({ username: state.username, level: '9999', mustChangePassword: state.forced })
    switch (operation) {
      case 'getSourceIp':
        return ok({ ip: '192.0.2.12' })
      case 'login':
        state.signedIn = true
        state.username = String(args.username)
        return session()
      case 'getSession':
        return session()
      case 'logout':
        state.signedIn = false
        return done()
      case 'changePassword':
        state.forced = false
        return done()
      case 'changeSuperPassword':
        return done()
      case 'getOwnQr':
        return ok({ image: state.qrImage })
      case 'getDashboard':
        return ok({ majorError: state.majorError })
      case 'getServerTime':
        return ok({ zone: '本机', unixTime: 1798086600 })
      case 'listSystems':
        return ok([
          {
            uuid: 'main',
            name: '系统设置',
            englishName: 'system_setting',
            indexUrl: '/system_setting/',
          },
          { uuid: 'elim', name: '消除系统' },
          { uuid: 'member', name: '会员系统' },
        ])
      case 'getMenu':
        return ok({
          sidebar: [
            {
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

      case 'listSites':
        return ok(
          Array.from({ length: state.sites }, (_, i) => ({
            name: i ? '分站 ' + i : '主站',
            disabled: i ? true : state.front,
          })),
        )
      case 'updateFrontend':
        state.front = Boolean(args.disabled)
        return done()
      case 'getSiteSettings':
        return ok({ timeZone: state.zone, timeZoneLocked: state.zoneLocked })
      case 'updateSiteSettings':
        state.zone = String(args.timeZone)
        state.zoneLocked = true
        if (args.robotKey) state.configured = true
        return done()
      case 'listDomains':
        return ok(domains)
      case 'createDomain':
      case 'updateDomain': {
        const value = args as components['schemas']['DomainInput']
        if (operation === 'createDomain') {
          const id = crypto.randomUUID()
          domains.unshift({ id, ...value, certificate: false, status: 'unchecked' })
          return ok({ id }, 201)
        }
        const row = domains.find((d) => d.id === args.id)
        if (!row) return fail('域名不存在')
        Object.assign(row, value, {
          certificate: row.host === value.host && row.certificate,
          status: 'unchecked',
          checkedAt: undefined,
        })
        return done()
      }
      case 'checkDomains':
        for (const row of domains) {
          row.status = 'ok'
          row.checkedAt = new Date().toLocaleString('zh-CN', { hour12: false })
        }
        return done()
      case 'configureCertificate': {
        const row = domains.find((d) => d.id === args.id)
        if (!row) return fail('域名不存在')
        row.certificate = true
        return done()
      }
      case 'getIpStatus':
        return ok({ enabled: state.enabled })
      case 'setIpStatus':
        state.enabled = Boolean(args.enabled)
        return done()
      case 'listIps':
        return ok(
          state.ips.filter(
            (row) =>
              row.deleted === args.deleted &&
              (args.enabled === undefined || args.enabled === row.enabled),
          ),
        )
      case 'updateIp': {
        const row = state.ips.find((r) => r.id === args.id)
        if (!row) return fail('IP 不存在')
        row.enabled = Boolean(args.enabled)
        return done()
      }
      case 'createIp': {
        if (state.ips.some((r) => !r.deleted && r.ip === args.ip)) return fail('重复的 IP')
        const id = String(state.ips.length + 1)
        state.ips.unshift({
          id,
          ip: String(args.ip),
          enabled: true,
          deleted: false,
          createdBy: state.username,
          updatedBy: '',
        })
        return ok({ id }, 201)
      }
      case 'removeIps': {
        for (const row of state.ips) if ((args.ids as string[]).includes(row.id)) row.deleted = true
        return done()
      }
      case 'listLoginLogs':
        return page(logins)
      case 'listOperationLogs':
        return page(
          operations.filter(
            (row) =>
              row.scope === 'main' &&
              (!args.startDate || row.createdAt.slice(0, 10) >= String(args.startDate)) &&
              (!args.endDate || row.createdAt.slice(0, 10) <= String(args.endDate)) &&
              (!args.username || row.username === args.username) &&
              (!args.ip || row.ip === args.ip) &&
              (!args.menuId || row.menuId === args.menuId) &&
              (!args.action || row.action === args.action),
          ),
        )
      case 'listRobots':
        return ok([
          { username: 'audit_bot', name: '审核机器人', online: true },
          { username: 'pay_bot', name: '充值机器人', online: false },
          { username: 'notify_bot', name: '通知机器人', online: true },
        ])
      case 'listAccounts':
        return state.invalidList ? ok({ items: null }) : page(users)
      case 'updateAccount': {
        const user = users.find((row) => row.id === args.id)
        if (!user) return fail('请刷新帐号清单')
        Object.assign(user, snapshot)
        return done()
      }
      case 'createAccount': {
        if (users.some((u) => u.username === args.username)) return fail('帐号重复')
        const id = crypto.randomUUID()
        users.unshift({ ...snapshot, id, active: true, otpEnabled: true })
        return ok({ id }, 201)
      }
      case 'deleteAccount': {
        const i = users.findIndex((row) => row.id === args.id)
        if (i < 0) return fail('帐号不存在')
        users.splice(i, 1)
        return done()
      }
      case 'listGroups':
        return page(groups.map(({ name, uuid }) => ({ name, uuid })))
      case 'createGroup': {
        const uuid = crypto.randomUUID()
        groups.push({ id: uuid, name: String(args.name), uuid, tree: initialTree(), assigned: [] })
        return ok({ id: uuid }, 201)
      }
      case 'deleteGroup': {
        const i = groups.findIndex((row) => row.uuid === args.groupId)
        if (i < 0) return fail('群组不存在')
        groups.splice(i, 1)
        return done()
      }
    }
    const group = groups.find((item) => item.uuid === args.groupId)
    if (!group) return fail('群组不存在')
    const roster = () => ({
      availableMembers: people.filter((p) => !group.assigned.includes(p.uuid)),
      members: people.filter((p) => group.assigned.includes(p.uuid)),
    })
    switch (operation) {
      case 'getGroup':
        return ok({ name: group.name, permissions: group.tree, ...roster() })
      case 'replacePermissions':
        group.tree = args.permissions as typeof group.tree
        return done()
      case 'replaceMembers':
        group.assigned = args.memberIds as string[]
        return state.noMemberBody ? done() : ok(roster())
    }
  }
  return { state, respond }
}
