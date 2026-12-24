import { expect, test, type Page } from '@playwright/test'
import { attachBackend } from './backend'

async function openLog(page: Page) {
  const state = await attachBackend(page)
  await page.clock.setFixedTime(new Date(2026, 11, 15, 12))
  await page.goto('/operationLog')
  await expect(page.locator('.logs tbody tr')).toHaveCount(25)
  return state
}

test('主系统操作日志仅保留搜寻，筛选会回到第一页并包含结束日', async ({ page }) => {
  const state = await openLog(page)
  const rows = page.locator('.logs tbody tr')
  const search = page.getByRole('button', { name: '搜寻', exact: true })
  await expect(page.locator('.search-box .el-button')).toHaveText(['搜寻'])
  await expect(page.locator('.el-pagination__total')).toContainText('32')
  await expect(page.locator('.logs tbody')).not.toContainText('风险设置')
  await page.locator('.btn-next').click()
  await expect(rows).toHaveCount(7)
  await page.getByPlaceholder('请输入开始日期').click()
  const popup = page.locator('.operation-date-panel')
  await expect(popup.locator('.el-time-panel,.el-date-range-picker__time-header')).toHaveCount(0)
  const day = popup.locator('.is-left td.available').filter({ hasText: /^24$/ })
  await day.click()
  await day.click()
  await expect(popup).toBeHidden()
  await search.click()
  await expect(rows).toHaveCount(5)
  await expect(page.locator('.el-pager .is-active')).toHaveText('1')
  await page.getByLabel('操作人', { exact: true }).fill('alex.chen')
  await page.getByLabel('操作IP', { exact: true }).fill('192.0.2.12')
  const filters = page.locator('.search-box .el-select')
  await filters.first().click()
  await expect(page.getByRole('option', { name: '风险设置' })).toHaveCount(0)
  await page.getByRole('option', { name: '帐号管理', exact: true }).click()
  await filters.last().click()
  await page.getByRole('option', { name: '修改', exact: true }).click()
  await search.click()
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('alex.chen')
  expect(state.calls.filter((c) => c.app === 'action_log').at(-1)).toEqual({
    mod: 'sys',
    app: 'action_log',
    func: 'list',
    list: {
      area_start: '2026-12-24 00:00:00',
      area_end: '2026-12-24 23:59:59',
      create_name: 'alex.chen',
      ip: '192.0.2.12',
      menu_id: 'admin_setup',
      action: '2',
      limit: 25,
      offset: 0,
      authority: 2,
    },
  })
  await page.getByLabel('操作IP', { exact: true }).fill('203.0.113.254')
  await search.click()
  await expect(rows).toHaveText(['查无资料'])
  expect(
    state.calls.filter((c) => c.app === 'action_log').every((c) => c.func === 'list' && c.mod === 'sys'),
  ).toBe(true)
})

test('窄屏使用单月日期面板，可跨月搜寻与清空日期', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 620 })
  await openLog(page)
  const start = page.getByPlaceholder('请输入开始日期')
  const end = page.getByPlaceholder('请输入结束日期')
  const calendar = page.locator('.operation-date-panel .el-date-range-picker')
  await start.click()
  await expect(calendar).toBeVisible()
  expect(await calendar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await calendar.locator('td.available').filter({ hasText: /^23$/ }).click()
  await calendar.getByRole('button', { name: '下个月' }).click()
  await calendar.locator('td.available').filter({ hasText: /^2$/ }).click()
  await expect(start).toHaveValue('2026-12-23')
  await expect(end).toHaveValue('2027-01-02')
  await page.getByRole('button', { name: '搜寻' }).click()
  await expect(page.locator('.logs tbody tr')).toHaveCount(10)
  await start.hover()
  await page.locator('.el-date-editor .el-range__close-icon').click()
  await expect(start).toHaveValue('')
  await expect(end).toHaveValue('')
  await page.getByRole('button', { name: '搜寻' }).click()
  await expect(page.locator('.logs tbody tr')).toHaveCount(25)
})
