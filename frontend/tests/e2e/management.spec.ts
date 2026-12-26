import { test, expect, type Page, type Route } from '@playwright/test'
import { attachBackend } from './backend'

const screenshot = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/previews/' + name + '.png', animations: 'disabled' })
}
const clickButton = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().click()
const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })
const submitDialog = async (page: Page) => {
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '送出' }).click()
  await expect(dialog).toBeHidden()
}

test('帐号清单、分页、新增、编辑与删除', async ({ page }) => {
  const state = await attachBackend(page)
  await page.goto('/admin_setup')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.locator('.page-table tbody tr')).toHaveCount(25)
  await expect(page.locator('.clock')).toContainText('本机时间')
  await expect(page.getByRole('columnheader')).toHaveCount(10)
  await expect(page.locator('.el-pagination .el-select')).toBeVisible()
  await screenshot(page, 'accounts')
  await expect(page.getByRole('button', { name: '绑定OTP' })).toHaveCount(1)
  await page.locator('.btn-next').click()
  await expect(page.locator('.page-table tbody tr')).toHaveCount(7)
  await page.locator('.btn-prev').click()
  await clickButton(page, '修改 kevin.wu')
  await expect(page.locator('#nickname')).toHaveValue('吴冠廷')
  await expect(page.getByRole('dialog').locator('td:first-child')).toHaveText([
    '管理员昵称',
    '启用状态',
    'OTP启用状态',
    '机器人帐号',
  ])
  await screenshot(page, 'edit')
  await expect(page.locator('#password')).toHaveCount(0)
  await page.locator('#nickname').fill('保留繁體姓名')
  state.failOnce = 'updateAccount'
  await clickButton(page, '送出')
  await expect(page.getByRole('dialog')).toContainText('测试保存失败')
  await expect(page.locator('#nickname')).toHaveValue('保留繁體姓名')
  await submitDialog(page)
  await expect(page.locator('tbody')).toContainText('保留繁體姓名')
  expect([...state.calls].reverse().find((c) => c.operation === 'updateAccount')).toEqual({
    operation: 'updateAccount',
    id: '102',
    active: true,
    otpEnabled: true,
    robot: false,
    name: '保留繁體姓名',
  })
  await clickButton(page, '新增')
  await clickButton(page, '送出')
  await expect(page.getByRole('dialog')).toContainText('请填写所有必填字段')
  await page.locator('#username').fill('demo.case')
  await page.locator('#password').fill(crypto.randomUUID())
  await page.locator('#nickname').fill('测试新增')
  await submitDialog(page)
  await clickButton(page, '删除 demo.case')
  await expect(
    page.getByRole('dialog').getByRole('button', { name: '送出' }),
  ).toHaveAccessibleDescription(/测试新增/)
  await submitDialog(page)
  await expect(page.getByText('demo.case', { exact: true })).toHaveCount(0)
  expect(state.users).toHaveLength(32)
})

test('群组增删与删除目标确认', async ({ page }) => {
  const state = await attachBackend(page)
  await page.goto('/page_setup')
  await expect(page.getByText('运营管理组', { exact: true })).toBeVisible()
  await screenshot(page, 'groups')
  await clickButton(page, '新增')
  await page.locator('#group-name').fill('测试群组')
  await submitDialog(page)
  await clickButton(page, '删除 测试群组')
  await expect(
    page.getByRole('dialog').getByRole('button', { name: '送出' }),
  ).toHaveAccessibleDescription(/测试群组/)
  await submitDialog(page)
  await expect(page.getByText('测试群组', { exact: true })).toHaveCount(0)
  expect(state.groups).toHaveLength(6)
})

test('跨分页权限草稿、独立更新成员与失败重试', async ({ page }) => {
  const state = await attachBackend(page)
  await page.goto('/page_setup')
  await clickButton(page, '修改 运营管理组')
  await expect(radio(page, '帐号管理 可操作')).toBeChecked()
  await screenshot(page, 'permissions')
  await radio(page, '帐号与权限 唯读').check()
  await expect(radio(page, '超级密码 唯读')).toBeChecked()
  await radio(page, '帐号管理 可操作').check()
  await expect(page.locator('.parent td').first()).toHaveAttribute('title', '混合')
  await expect(page.locator('.parent').first().getByRole('radio', { checked: true })).toHaveCount(0)
  await page.getByRole('tab', { name: '消除系统' }).click()
  await radio(page, '活动配置 禁用').check()
  await page.getByRole('tab', { name: '主系统' }).click()
  await clickButton(page, '帐号管理')
  const panels = page.locator('.el-transfer-panel')
  const selected = panels.last().locator('.el-transfer-panel__item')
  await expect(selected).toHaveCount(8)
  await screenshot(page, 'members')
  await panels.first().locator('.el-transfer-panel__item').first().click()
  await page.locator('.el-transfer__buttons button').last().click()
  await expect(selected).toHaveCount(9)
  await submitDialog(page)
  expect(state.calls.find((c) => c.operation === 'replaceMembers')).not.toHaveProperty('permissions')
  await clickButton(page, '帐号管理')
  await expect(selected).toHaveCount(9)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(radio(page, '超级密码 唯读')).toBeChecked()
  await page.getByRole('link', { name: '权限管理' }).click()
  await clickButton(page, '取消')
  await expect(radio(page, '超级密码 唯读')).toBeChecked()
  state.failOnce = 'replacePermissions'
  await clickButton(page, '送出')
  await expect(page.locator('.form-error')).toContainText('测试保存失败')
  await clickButton(page, '送出')
  await expect(page.getByText('保存成功', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('尚未保存')).toHaveCount(0)
  const body = [...state.calls].reverse().find((c) => c.operation === 'replacePermissions')
  expect(body).not.toHaveProperty('memberIds')
  expect(body?.permissions).toHaveLength(3)
  await page.reload()
  await expect(radio(page, '超级密码 唯读')).toBeChecked()
  await page.getByRole('tab', { name: '消除系统' }).click()
  await expect(radio(page, '活动配置 禁用')).toBeChecked()
  expect(state.groups[0]?.assigned).toHaveLength(9)
})

test('唯读、禁止直接访问与错误恢复', async ({ page }) => {
  const state = await attachBackend(page)
  state.invalidList = true
  await page.goto('/admin_setup')
  await expect(page.getByRole('alert')).toContainText('返回数据格式异常')
  state.invalidList = false
  state.users.length = 0
  await clickButton(page, '重试')
  await expect(page.locator('tbody')).toContainText('查无资料')
  state.readOnly = true
  state.hideAccounts = true
  await page.reload()
  await expect(page.getByText('无访问权限')).toBeVisible()
  await expect(page.locator('.page-table')).toHaveCount(0)
  await page.getByRole('link', { name: '权限管理' }).click()
  await clickButton(page, '查看 运营管理组')
  await expect(radio(page, '帐号管理 可操作')).toBeDisabled()
  await expect(page.getByRole('button', { name: '送出' })).toHaveCount(0)
})

test('窄屏可打开菜单和编辑权限', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await attachBackend(page)
  await page.goto('/admin_setup')
  await expect(page.getByText('alex.chen', { exact: true })).toBeVisible()
  await screenshot(page, 'accounts-mobile')
  await clickButton(page, '切换菜单')
  await page.getByRole('link', { name: '权限管理' }).click()
  await clickButton(page, '修改 运营管理组')
  await expect(radio(page, '帐号管理 可操作')).toBeChecked()
  await screenshot(page, 'permissions-mobile')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('成员写入只返回成功时重新读取，保留权限草稿', async ({ page }) => {
  const state = await attachBackend(page)
  state.noMemberBody = true
  await page.goto('/page_setup_content?uuid=group-1&name=team')
  await radio(page, '帐号管理 唯读').check()
  await clickButton(page, '帐号管理')
  const panels = page.locator('.el-transfer-panel')
  await panels.last().locator('.el-transfer-panel__item').first().click()
  await page.locator('.el-transfer__buttons button').first().click()
  await submitDialog(page)
  await expect(radio(page, '帐号管理 唯读')).toBeChecked()
  const calls = state.calls.filter((c) =>
    ['getGroup', 'replaceMembers', 'replacePermissions'].includes(c.operation),
  )
  expect(calls.map((c) => c.operation)).toEqual(['getGroup', 'replaceMembers', 'getGroup'])
  expect(calls[1]?.memberIds).toHaveLength(7)
  await clickButton(page, '帐号管理')
  await expect(panels.last().locator('.el-transfer-panel__item')).toHaveCount(7)
})
test('本人 OTP 初綁、逾期、重綁驗證與關閉時清除圖片', async ({ page }) => {
  const state = await attachBackend(page)
  let otherRequested = false
  await page.route('**/__test__/other', async (route) => {
    otherRequested = true
    await route.abort()
  })
  await page.route('**/__test__/qr', (route) =>
    route.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64',
      ),
    }),
  )
  await page.goto('/admin_setup')
  await expect(page.getByRole('button', { name: '绑定OTP' })).toHaveCount(1)
  expect(state.calls.filter((c) => c.operation === 'getOwnQr')).toHaveLength(0)
  const dialog = page.getByRole('dialog')
  const image = dialog.locator('img[alt="本人绑定二维码"]')
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 100000).padStart(6, '0')
  const begin = async () => {
    await dialog.getByLabel('当前密码').fill(crypto.randomUUID())
    await clickButton(page, '获取二维码')
    await expect(image).toBeVisible()
  }
  const confirm = async () => {
    await dialog.getByLabel('新验证码').fill(code)
    await clickButton(page, '确认绑定')
  }
  await clickButton(page, '绑定OTP')
  await expect(dialog.getByLabel('原验证码')).toHaveCount(0)
  await begin()
  await page.keyboard.press('Escape')
  await expect(image).toHaveCount(0)
  expect(state.calls.filter((c) => c.operation === 'getOwnQr')).toEqual([
    { operation: 'getOwnQr', enrollmentId: 'enrollment-1' },
  ])
  expect(state.users[0]?.otpBound).toBe(false)
  await clickButton(page, '绑定OTP')
  await expect(dialog.getByLabel('当前密码')).toHaveValue('')
  await begin()
  await page.route(
    '**/api/v1/me/otp/enrollments/*/confirm',
    (route) =>
      route.fulfill({
        status: 410,
        json: { error: { code: 'ENROLLMENT_EXPIRED', message: '绑定已失效，请重新获取' } },
      }),
    { times: 1 },
  )
  await confirm()
  await expect(dialog).toContainText('绑定已失效')
  await expect(image).toHaveCount(0)
  await begin()
  state.failOnce = 'confirmOtpEnrollment'
  await confirm()
  await expect(dialog).toContainText('测试保存失败')
  await expect(dialog.getByLabel('新验证码')).toHaveValue('')
  expect(state.users[0]?.otpBound).toBe(false)
  await confirm()
  await expect(dialog).toBeHidden()
  expect(state.bindingRevision).toBe(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await clickButton(page, '重新绑定OTP')
  await expect(dialog).toContainText('原验证器仍然有效')
  await dialog.getByLabel('当前密码').fill(crypto.randomUUID())
  await clickButton(page, '获取二维码')
  await expect(dialog).toContainText('请输入密码和六位原验证码')
  await dialog.getByLabel('原验证码').fill(code)
  await begin()
  await expect(image).toBeInViewport()
  expect(state.bindingRevision).toBe(1)
  state.failOnce = 'confirmOtpEnrollment'
  await confirm()
  await expect(dialog).toContainText('测试保存失败')
  expect(state.bindingRevision).toBe(1)
  await confirm()
  await expect(dialog).toBeHidden()
  expect(state.bindingRevision).toBe(2)
  expect(JSON.stringify(state.calls)).not.toMatch(/password|currentOtp|"otp"/i)
  expect(otherRequested).toBe(false)
})
test('未通过登录验证时返回登录页，不加载帐号清单', async ({ page }) => {
  const state = await attachBackend(page)
  state.failOnce = 'getSession'
  await page.route('**/__test__/login', (route) =>
    route.fulfill({ contentType: 'text/plain', body: '登录' }),
  )
  await page.goto('/admin_setup')
  await expect(page).toHaveURL(/__test__\/login$/)
  expect(state.calls.map((c) => c.operation)).toEqual(['getSession'])
})

// 控制回應順序，不用固定等待時間猜測網路延遲。
async function holdRequest(page: Page, operation: 'getGroup' | 'replacePermissions') {
  let captured!: (route: Route) => void
  const pending = new Promise<Route>((resolve) => {
    captured = resolve
  })
  const path = operation === 'getGroup' ? '**/api/v1/groups/*' : '**/api/v1/groups/*/permissions'
  async function hold(route: Route) {
    await page.unroute(path, hold)
    captured(route)
  }
  await page.route(path, hold)
  return { pending }
}

test('切换群组后取消旧请求，迟到的权限与成员不覆盖当前群组', async ({ page }) => {
  await attachBackend(page)
  await page.goto('/page_setup')
  const { pending } = await holdRequest(page, 'getGroup')
  await clickButton(page, '修改 运营管理组')
  const held = await pending
  const cancelled = page.waitForEvent('requestfailed', (req) => req === held.request())
  await page.getByRole('link', { name: '权限管理' }).click()
  await cancelled
  await clickButton(page, '修改 客服支援组')
  await radio(page, '帐号管理 禁用').check()
  await held.fallback()
  await expect(page.getByRole('heading')).toHaveText('群组权限')
  await expect(page.getByRole('heading')).toHaveAttribute('title', '客服支援组')
  await expect(radio(page, '帐号管理 禁用')).toBeChecked()
  await clickButton(page, '帐号管理')
  await expect(
    page.locator('.el-transfer-panel').last().locator('.el-transfer-panel__item'),
  ).toHaveCount(1)
})

test('权限保存逾时不重复写入，保留草稿供确认后重试', async ({ page }) => {
  test.setTimeout(40000)
  const state = await attachBackend(page)
  await page.goto('/page_setup_content?uuid=group-1&name=team')
  await radio(page, '帐号管理 唯读').check()
  const { pending } = await holdRequest(page, 'replacePermissions')
  const writes: string[] = []
  page.on('request', (req) => {
    if (req.method() === 'PUT' && req.url().endsWith('/permissions')) writes.push(req.url())
  })
  const submit = page.getByRole('button', { name: '送出' })
  await submit.evaluate((button) => {
    if (!(button instanceof HTMLButtonElement)) throw new Error('Missing submit button')
    button.click()
    button.click()
  })
  await pending
  await expect(submit).toBeDisabled()
  await expect(page.getByRole('alert')).toContainText('请求超时', { timeout: 26000 })
  await expect(radio(page, '帐号管理 唯读')).toBeChecked()
  await expect(page.getByText('尚未保存')).toBeVisible()
  await expect(page.getByText('保存成功')).toHaveCount(0)
  expect(writes).toHaveLength(1)
  await submit.click()
  await expect(page.getByText('保存成功', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('尚未保存')).toHaveCount(0)
  expect(writes).toHaveLength(2)
  expect(state.calls.filter((c) => c.operation === 'replacePermissions')).toHaveLength(1)
})

test('登出成功後清除工作階段並回到登入頁', async ({ page }) => {
  const state = await attachBackend(page)
  await page.route('**/__test__/login', (route) =>
    route.fulfill({ contentType: 'text/plain', body: '登录' }),
  )
  await page.goto('/admin_setup')
  state.failOnce = 'logout'
  await page.locator('button.user').click()
  await page.getByText('登出', { exact: true }).click()
  await expect(page.getByText('测试保存失败')).toBeVisible()
  await expect(page).toHaveURL(/admin_setup$/)
  expect((await page.context().cookies()).map((c) => c.name)).toEqual(['pr6_session'])
  await page.locator('button.user').click()
  await page.getByText('登出', { exact: true }).click()
  await expect(page).toHaveURL(/__test__\/login$/)
  expect(state.calls.filter((c) => c.operation === 'logout')).toHaveLength(2)
  const keys = (await page.context().cookies()).map((c) => c.name)
  expect(keys).not.toContain('pr6_session')
  expect(keys).not.toContain('username')
  expect(keys).not.toContain('level')
})
