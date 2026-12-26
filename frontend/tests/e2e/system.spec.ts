import { test, expect, type Page } from '@playwright/test'
import { attachBackend } from './backend'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function shot(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/previews/' + name + '.png', animations: 'disabled' })
}

test('来源 IP、登录、强制改密、首页告警与个人菜单', async ({ page }) => {
  const data = await attachBackend(page)
  data.forced = true
  data.signedIn = false
  await page.context().clearCookies()
  data.majorError = '测试告警'
  await page.goto('/login')
  await expect(page.getByLabel('来源 IP')).toHaveValue('192.0.2.12')
  await shot(page, 'login')
  await page.getByLabel('帐号').fill('alex.chen')
  await page.getByLabel('密码').fill(crypto.randomUUID())
  await page.getByLabel('密码').press('Enter')
  await expect(page).toHaveURL(/change_password$/)
  await expect(page.getByText('请先修改密码', { exact: false })).toBeVisible()
  const session = (await page.context().cookies()).find((c) => c.name === 'pr6_session')
  expect(session?.httpOnly).toBe(true)
  expect(session?.path).toBe('/api/v1')
  expect(data.calls.filter((c) => c.operation === 'login')).toEqual([
    { operation: 'login', username: 'alex.chen' },
  ])
  await page.goto('/admin_setup')
  await expect(page).toHaveURL(/change_password$/)
  expect(data.calls.some((c) => c.operation === 'listAccounts')).toBe(false)
  const next = crypto.randomUUID().replaceAll('-', '')
  await page.getByPlaceholder('请输入旧密码').fill(crypto.randomUUID())
  await page.getByPlaceholder('请输入新密码').fill(next)
  await page.getByPlaceholder('请输入确认新密码').fill('different')
  await button(page, '保存').click()
  await expect(page.getByRole('alert')).toHaveText('新密码与确认新密码不符')
  await page.getByPlaceholder('请输入确认新密码').fill(next)
  await button(page, '保存').click()
  await expect(page.getByRole('heading', { name: '首页' })).toBeVisible()
  await expect(page.getByText('测试告警')).toBeVisible()
  expect(data.calls.filter((c) => c.operation === 'changePassword')).toHaveLength(1)
  data.majorError = ''
  await page.reload()
  await expect(page.getByText('请直接选择左侧选单', { exact: false })).toBeVisible()
  await shot(page, 'dashboard')
  await page.locator('button.user').click()
  await page.getByRole('menuitem', { name: '修改密码' }).click()
  await expect(page.getByPlaceholder('请输入旧密码')).toHaveValue('')
  await shot(page, 'password')
  await page.getByRole('link', { name: '超级密码' }).click()
  await expect(page.getByPlaceholder('请输入管理者密码')).toBeVisible()
  await shot(page, 'super-password')
  for (const input of await page.locator('input[type=password]').all())
    await input.fill(crypto.randomUUID())
  await button(page, '保存').click()
  await expect(page.getByPlaceholder('请输入新超级密码')).toHaveValue('')
  expect(data.calls.filter((c) => c.operation === 'changeSuperPassword')).toHaveLength(1)
})

test('网站前台开关与时区独立保存，多站没有站台参数时禁止写入', async ({ page }) => {
  const data = await attachBackend(page)
  await page.goto('/param_setup')
  await expect(page.locator('.page-form fieldset > :is(label,.form-row) > span:first-child')).toHaveText(
    ['前台停用参数', '时区', '机器人密钥'],
  )
  const key = page.getByPlaceholder('请输入机器人密钥')
  await expect(key).toHaveValue('')
  await expect(key).toHaveAttribute('type', 'password')
  await expect(page.locator('.page-form .field-note')).toHaveCount(0)
  await shot(page, 'settings')
  await button(page, '保存').last().click()
  await expect(page.getByText('设置未变更')).toBeVisible()
  expect(data.zoneLocked).toBe(false)
  await page.getByText('关闭', { exact: true }).click()
  await button(page, '保存').first().click()
  await page.getByRole('dialog').getByRole('button', { name: '确定' }).click()
  await expect.poll(() => data.front).toBe(true)
  expect(data.calls.filter((c) => c.operation === 'updateSiteSettings')).toHaveLength(0)
  await page.locator('.page-form .el-select').click()
  await page.getByRole('option', { name: '越南时间' }).click()
  await button(page, '保存').last().click()
  await expect.poll(() => data.zone).toBe('4')
  await expect(page.locator('.page-form .el-select__wrapper')).toHaveClass(/is-disabled/)
  expect(data.calls.find((c) => c.operation === 'updateSiteSettings')).toEqual({
    operation: 'updateSiteSettings',
    timeZone: '4',
  })
  data.sites = 2
  await page.reload()
  await expect(page.getByText('当前接口无法指定写入站台', { exact: false })).toBeVisible()
  await expect(button(page, '保存')).toHaveCount(0)
})

test('唯讀帳號能檢視白名單及域名，沒有寫入操作', async ({ page }) => {
  const data = await attachBackend(page)
  data.readOnly = true
  await page.goto('/whiteip_list')
  await expect(page.locator('tbody tr')).toHaveCount(data.ips.filter((ip) => !ip.deleted).length)
  await expect(button(page, '新增')).toHaveCount(0)
  await expect(button(page, '批次删除')).toHaveCount(0)
  await expect(page.getByRole('switch', { name: '白名单总开关' })).toBeDisabled()
  await expect(page.getByRole('switch', { name: '启用 192.0.2.1', exact: true })).toBeDisabled()
  const table = page.locator('tbody')
  await expect(table.getByRole('switch', { disabled: false })).toHaveCount(0)
  await expect(table.getByRole('checkbox')).toHaveCount(0)
  await expect(table.getByRole('button', { name: /^删除/ })).toHaveCount(0)
  await expect(table.locator('.actions')).toHaveCount(0)
  await page.getByRole('link', { name: '域名管理', exact: true }).click()
  await expect(page.getByRole('heading', { name: '域名管理' })).toBeVisible()
  await expect(button(page, '新增')).toHaveCount(0)
  await expect(button(page, '检测全部域名')).toHaveCount(0)
  expect(
    data.calls
      .filter((c) => c.operation.toLowerCase().includes('ip'))
      .map((c) => c.operation)
      .sort(),
  ).toEqual(['getIpStatus', 'listIps'])
})

test('IP 切换、筛选、取消选择、单笔新增与批次删除', async ({ page }) => {
  const data = await attachBackend(page)
  await page.goto('/whiteip_list')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(data.ips.filter((ip) => !ip.deleted).length)
  await expect(page.locator('.el-pagination')).toHaveCount(0)
  await shot(page, 'ip-list')
  await button(page, '新增').click()
  await expect(page.locator('#new-ip')).toBeVisible()
  await shot(page, 'ip-add')
  await page.locator('#new-ip').fill('192.0.2.999')
  await button(page, '送出').click()
  await expect(page.getByRole('dialog')).toContainText('有效的 IP')
  await page.locator('#new-ip').fill('203.0.113.29')
  await button(page, '送出').click()
  await expect(rows.first()).toContainText('203.0.113.29')
  await page.locator('.search-box .el-switch').click()
  await page.getByRole('dialog').getByRole('button', { name: '确定' }).click()
  await expect.poll(() => data.enabled).toBe(false)
  await rows.first().locator('.el-switch').click()
  await expect.poll(() => data.ips[0]?.enabled).toBe(false)
  await rows.first().locator('.el-checkbox').click()
  await page.locator('.search-box .el-select').click()
  await page.getByRole('option', { name: '关闭' }).click()
  await button(page, '批次删除').click()
  await expect(page.getByText('请选择要删除的资料')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(data.calls.some((c) => c.operation === 'removeIps')).toBe(false)
  await rows.first().locator('.el-checkbox').click()
  await rows.nth(1).locator('.el-checkbox').click()
  await button(page, '批次删除').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('2笔数据')
  await shot(page, 'ip-delete')
  await page.locator('#confirm-delete').fill('delete')
  await expect(button(page, '送出')).toBeDisabled()
  await page.locator('#confirm-delete').fill('Delete')
  await button(page, '送出').click()
  await expect(dialog).toBeHidden()
  expect(data.calls.find((c) => c.operation === 'removeIps')?.ids).toEqual(['31', '1'])
  await page.getByRole('tab', { name: '已删除列表' }).click()
  await expect(rows.first()).toContainText('203.0.113.29')
  await expect(rows).toHaveCount(5)
  await shot(page, 'ip-deleted')
  await expect(page.locator('tbody .actions')).toHaveCount(0)
})

test('登入日志只显示登录帐号、IP 与时间、默认十笔、切换每页笔数后回到第一页', async ({ page }) => {
  const data = await attachBackend(page)
  await page.goto('/login_info')
  await expect(page.getByRole('heading')).toHaveText('登入日志')
  await expect(page.getByRole('columnheader')).toHaveText(['管理员帐号', '上次登录IP', '上次登录时间'])
  await expect(page.locator('.search-box,.notice,.status-label')).toHaveCount(0)
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(10)
  await expect(rows.first().getByRole('cell')).toHaveText([
    'alex.chen',
    '192.0.2.12',
    '2026-12-24 15:18:05',
  ])
  await shot(page, 'login-info')
  await page.locator('.btn-next').click()
  await expect(page.locator('.el-pager .is-active')).toHaveText('2')
  await page.locator('.el-pagination .el-select').click()
  const choices = page.getByRole('option')
  await expect(choices).toHaveCount(5)
  await choices.filter({ hasText: /^25/ }).click()
  await expect(rows).toHaveCount(25)
  await expect(rows.first()).toContainText('alex.chen')
  await page.locator('.btn-next').click()
  await expect(rows).toHaveCount(7)
  expect(
    data.calls.filter((c) => c.operation === 'listLoginLogs').map((c) => [c.page, c.pageSize]),
  ).toEqual([
    [1, 10],
    [2, 10],
    [1, 25],
    [2, 25],
  ])
})

test('机器人查询失败保留最后状态，停止更新与离开页面均取消轮询', async ({ page }) => {
  await page.clock.install()
  const data = await attachBackend(page)
  const count = () => data.calls.filter((c) => c.operation === 'listRobots').length
  await page.goto('/robot_connect_status')
  await expect(page.getByText('通知机器人')).toBeVisible()
  await expect(page.locator('.el-pagination')).toHaveCount(0)
  await expect(page.locator('.search-box')).not.toContainText('最后更新')
  await shot(page, 'robots')
  data.failOnce = 'listRobots'
  await page.clock.fastForward(16000)
  await expect(page.getByText('资料未更新', { exact: false })).toBeVisible()
  await expect(page.getByText('通知机器人')).toBeVisible()
  await page.locator('.search-box .el-select').click()
  await page.getByRole('option', { name: '停止更新' }).click()
  await page.clock.fastForward(121000)
  expect(count()).toBe(2)
  await page.locator('.search-box .el-select').click()
  await page.getByRole('option', { name: '30秒更新' }).click()
  await page.getByRole('link', { name: '帐号管理' }).click()
  await expect(page.locator('tbody tr')).toHaveCount(25)
  await page.clock.fastForward(121000)
  expect(count()).toBe(2)
})
