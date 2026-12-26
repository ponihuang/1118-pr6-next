import { expect, test, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const url = pathToFileURL(resolve('preview/index.html')).href
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const open = async (page: Page, name: string) => {
  await page.getByRole('link', { name, exact: true }).click()
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
}
const shot = async (page: Page, name: string) => {
  await page.screenshot({ path: 'test-results/previews/' + name + '.png', animations: 'disabled' })
}

test('独立预览可离线查看操作日志、检测域名、配置证书', async ({ page }) => {
  const requests: string[] = [],
    errors: string[] = []
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url)
  await expect(page.getByText('请直接选择左侧选单', { exact: false })).toBeVisible()
  await expect(page.locator('.demo-strip')).toHaveCount(0)
  expect((await page.getByRole('banner').boundingBox())?.y).toBe(0)
  const menu = page.getByRole('navigation', { name: '主菜单' }).getByRole('link')
  await expect(menu).toHaveText([
    '域名管理',
    '帐号管理',
    '权限管理',
    '超级密码',
    '网站设置',
    'IP白名单',
    '登录日志',
    '操作日志',
    '机器人状态',
  ])
  await page.locator('button.user').click()
  await expect(page.getByRole('menuitem')).toHaveText(['修改密码', '登出'])
  const dropdown = page.locator('.el-popper').filter({ has: page.getByRole('menuitem') })
  await expect(dropdown).toHaveCSS('opacity', '1')
  await shot(page, 'user-menu')
  await page.keyboard.press('Escape')
  await open(page, '帐号管理')
  await button(page, '绑定OTP').click()
  await expect(page.getByText('预览已隐藏二维码')).toBeVisible()
  await shot(page, 'otp')
  await expect(page.getByRole('dialog')).toHaveAccessibleName('绑定OTP')
  await expect(page.getByRole('dialog').getByRole('textbox')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await open(page, '操作日志')
  await expect(page).toHaveTitle('操作日志｜PR6系统管理后台')
  await expect(page.locator('.logs tbody tr')).toHaveCount(25)
  await shot(page, 'operation-log')
  await expect(page.getByRole('columnheader')).toHaveText([
    '系统编号',
    '操作时间',
    '操作人',
    '操作IP',
    '功能页面',
    '动作',
    '动作描述',
  ])
  await expect(button(page, '重设')).toHaveCount(0)
  await expect(button(page, '汇出数据')).toHaveCount(0)
  await expect(page.getByText('时间按本机时间显示。')).toHaveCount(0)
  await expect(page.locator('input[type="datetime-local"]')).toHaveCount(0)
  await page.getByLabel('操作人', { exact: true }).fill('alex.chen')
  await button(page, '搜寻').click()
  await expect(page.locator('.logs tbody tr')).toHaveCount(1)
  await expect(page.locator('.logs tbody tr')).toContainText('alex.chen')
  await expect(page.locator('.logs tbody tr')).toContainText(/将\s*启用状态\s*从\s*停用\s*修改为\s*启用/)
  await open(page, '域名管理')
  await expect(page.getByText('*.play.example.com')).toBeVisible()
  await shot(page, 'domains')
  await button(page, '检测全部域名').click()
  await expect(page.getByText('正常', { exact: true })).toHaveCount(4)
  await page.locator('tbody tr').nth(2).getByText('配置证书').click()
  await page.getByRole('dialog').getByText('确定', { exact: true }).click()
  await expect(page.locator('tbody tr').nth(2)).toContainText('已配置')
  await button(page, '新增').click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('.el-select').first().click()
  await page.getByRole('option', { name: '会员系统' }).click()
  await dialog.getByLabel('域名', { exact: true }).fill('*.member.example.com:8443')
  await dialog.getByText('保存', { exact: true }).click()
  await expect(page.getByText('*.member.example.com:8443')).toBeVisible()
  await page.getByRole('link', { name: 'PR6系统管理后台' }).click()
  await expect(page.getByRole('heading', { name: '首页' })).toBeVisible()
  await page.locator('button.user').click()
  await page.getByRole('menuitem', { name: '登出' }).click()
  await expect(page.getByLabel('来源 IP')).toHaveValue('192.0.2.12')
  expect(requests).toEqual([])
  expect(errors).toEqual([])
})

test('手机浏览全部主系统路由，无页面横向溢出或外部请求', async ({ page }) => {
  test.setTimeout(40000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 390, height: 844 })
  const requests: string[] = []
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url())
  })
  for (const [path, heading] of Object.entries({
    login: 'PR6 管理后台',
    '': '首页',
    admin_setup: '帐号管理',
    page_setup: '权限管理',
    'page_setup_content?uuid=group-1': '群组权限',
    change_password: '修改密码',
    modify_super_password: '超级密码',
    param_setup: '网站设置',
    whiteip_list: 'IP白名单',
    robot_connect_status: '机器人状态',
    operationLog: '操作日志',
    login_info: '登入日志',
    domain_setup: '域名管理',
  })) {
    await page.goto(url + '#/' + path)
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
    await expect(page.getByText('资料读取中…', { exact: true })).toHaveCount(0)
    expect(requests).toEqual([])
    await expect(page.locator('body')).not.toContainText('无访问权限')
    await expect(page.locator('body')).not.toContainText('请求失败')
    await expect(page).toHaveURL(url + '#/' + path)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: path })
      .toBeLessThanOrEqual(390)
    if (['param_setup', 'whiteip_list', 'domain_setup'].includes(path))
      await shot(page, path + '-mobile')
  }
  expect(errors).toEqual([])
})

test('旧建站网址回到主系统首页', async ({ page }) => {
  await page.goto(url + '#/site_setup')
  await expect(page).toHaveURL(url + '#/')
  await expect(page.getByRole('heading', { name: '首页' })).toBeVisible()
  await expect(page.getByRole('link', { name: '子系统建站' })).toHaveCount(0)
})

test('桌面菜单收合时域名列表保持可用，图标可展开子菜单', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(url + '#/domain_setup')
  const rail = page.locator('#sidebar')
  const main = page.getByRole('main')
  const title = page.getByRole('heading', { name: '域名管理' })
  const toggle = button(page, '切换菜单')
  const settings = button(page, '系统设置')
  await expect(title).toBeVisible()
  await expect(rail).toHaveCSS('width', '200px')
  const height = await title.evaluate((el) => el.clientHeight)
  const transitions = await page.evaluateHandle(() => {
    const names = new Set<string>()
    document.addEventListener('transitionrun', (event) => {
      const item = event.target
      if (item instanceof Element && item.matches('.workspace, .menu-items, .menu-arrow')) {
        names.add(event.propertyName)
      }
    })
    return names
  })
  const animated = (...properties: string[]) =>
    transitions.evaluate((names, props) => props.every((name) => names.has(name)), properties)
  await button(page, '系统切换').click()
  await expect(settings).toHaveAttribute('aria-expanded', 'false')
  await expect(rail.getByRole('link', { name: '系统设置' })).toBeVisible()
  await expect.poll(() => animated('max-height', 'transform')).toBeTruthy()
  await settings.click()
  await expect(rail.getByRole('link', { name: '域名管理' })).toBeVisible()
  await toggle.click()
  await expect(rail).toHaveCSS('width', '65px')
  await expect(main).toHaveCSS('width', '1215px')
  await expect.poll(() => animated('grid-template-columns')).toBeTruthy()
  expect(await title.evaluate((el) => el.clientHeight)).toBe(height)
  await expect(main.getByRole('table')).toBeInViewport()
  await shot(page, 'domain-compact')
  await button(page, '新增').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await settings.hover()
  await expect(page.getByRole('link', { name: '帐号管理' })).toBeVisible()
  await expect(page.locator('.sidebar-flyout:visible')).toHaveCSS('opacity', '1')
  await shot(page, 'menu-compact')
  await open(page, '帐号管理')
  await expect(rail).toHaveCSS('width', '65px')
  await toggle.click()
  await expect(rail).toHaveCSS('width', '200px')
  await expect(main).toHaveCSS('width', '1080px')
  await expect(page.locator('tbody tr')).toHaveCount(25)
})

test('手机菜单收起后不占空间，减少动态效果时仍能正常切换', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url + '#/domain_setup')
  const rail = page.locator('#sidebar')
  const toggle = button(page, '切换菜单')
  await expect(page.getByRole('heading', { name: '域名管理' })).toBeVisible()
  await expect(rail).toHaveCSS('height', '0px')
  await toggle.click()
  await expect(rail.getByRole('link', { name: '权限管理' })).toBeVisible()
  await expect(rail).toHaveCSS('transition-duration', '0s')
  await open(page, '权限管理')
  await expect(rail).toHaveCSS('height', '0px')
  await expect(page.getByRole('main')).toHaveCSS('width', '390px')
  await expect(page.getByRole('table')).toBeInViewport()
})
