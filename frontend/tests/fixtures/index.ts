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
  let enrollment: { id: string; username: string; expiresAt: number } | undefined
  let enrollmentCount = 0
  let job: components['schemas']['DomainCheck'] | undefined
  let jobCount = 0
  const validOtp = (value: unknown) => typeof value === 'string' && /^[0-9]{6}$/.test(value)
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
    bindingRevision: 0,
    failCheck: false,
    enabled: true,
    majorError: '',
    sites: [
      {
        siteId: 'main',
        name: '主站',
        disabled: false,
        timeZone: '2',
        timeZoneLocked: false,
        robotKeyConfigured: true,
      },
    ],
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
        enrollment = undefined
        state.signedIn = true
        state.username = String(args.username)
        return session()
      case 'getSession':
        return session()
      case 'logout':
        enrollment = undefined
        state.signedIn = false
        return done()
      case 'changePassword':
        state.forced = false
        return done()
      case 'changeSuperPassword':
        return done()
      case 'beginOtpEnrollment':
      case 'getOwnQr':
      case 'confirmOtpEnrollment': {
        const user = users.find((row) => row.username === state.username)
        if (!user || state.readOnly || state.hideAccounts) return fail('没有操作权限', 403, 'FORBIDDEN')
        if (operation === 'beginOtpEnrollment') {
          if (!args.password || (user.otpBound && !validOtp(args.currentOtp)))
            return fail('请验证当前身份')
          enrollment = {
            id: 'enrollment-' + ++enrollmentCount,
            username: state.username,
            expiresAt: Date.now() + 300000,
          }
          return ok({ id: enrollment.id, expiresAt: new Date(enrollment.expiresAt).toISOString() }, 201)
        }
        if (
          !enrollment ||
          enrollment.id !== args.enrollmentId ||
          enrollment.username !== state.username ||
          enrollment.expiresAt <= Date.now()
        )
          return fail('绑定已失效，请重新获取', 410, 'ENROLLMENT_EXPIRED')
        if (operation === 'getOwnQr') return ok({ image: state.qrImage })
        if (!validOtp(args.otp)) return fail('请填写六位验证码')
        enrollment = undefined
        user.otpBound = true
        state.bindingRevision++
        return done()
      }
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
        return ok(state.sites.map(({ siteId, name, disabled }) => ({ siteId, name, disabled })))
      case 'updateFrontend':
      case 'getSiteSettings':
      case 'updateSiteSettings': {
        const site = state.sites.find((item) => item.siteId === args.siteId)
        if (!site) return fail('站台不存在', 404, 'NOT_FOUND')
        if (operation === 'getSiteSettings') {
          const { siteId, timeZone, timeZoneLocked, disabled, robotKeyConfigured } = site
          return ok({ siteId, timeZone, timeZoneLocked, disabled, robotKeyConfigured })
        }
        if (state.readOnly) return fail('没有操作权限', 403, 'FORBIDDEN')
        if (operation === 'updateFrontend') {
          if (typeof args.disabled !== 'boolean') return fail('请选择前台状态')
          site.disabled = args.disabled
          return done()
        }
        if (site.timeZoneLocked && site.timeZone !== args.timeZone) return fail('时区已锁定')
        if (typeof args.timeZone !== 'string' || !['1', '2', '3', '4'].includes(args.timeZone))
          return fail('请选择时区')
        site.timeZone = args.timeZone
        site.timeZoneLocked = true
        if (args.robotKey) site.robotKeyConfigured = true
        return done()
      }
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
        if (state.readOnly) return fail('没有操作权限', 403, 'FORBIDDEN')
        if (!job || job.status === 'succeeded' || job.status === 'failed')
          job = { id: 'check-' + ++jobCount, status: 'queued', completed: 0, total: domains.length }
        return ok({ ...job }, 202)
      case 'getDomainCheck':
        if (!job || job.id !== args.checkId) return fail('检测任务不存在', 404, 'NOT_FOUND')
        if (job.status === 'queued') {
          job.status = 'running'
          job.completed = Math.floor(job.total / 2)
        } else if (job.status === 'running') {
          if (state.failCheck) job.status = 'failed'
          else {
            for (const row of domains) {
              row.status = 'ok'
              row.checkedAt = new Date().toLocaleString('zh-CN', { hour12: false })
            }
            job.status = 'succeeded'
            job.completed = job.total
          }
        }
        return ok({ ...job })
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
        users.unshift({ ...snapshot, id, active: true, otpEnabled: true, otpBound: false })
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
