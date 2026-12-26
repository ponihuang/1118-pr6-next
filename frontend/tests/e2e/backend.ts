import type { Page } from '@playwright/test'
import { createFixture } from '../fixtures'
export async function attachBackend(page: Page) {
  const { state, respond } = createFixture()
  await page.context().addCookies(
    ['username', 'level'].map((name, i) => ({
      name,
      value: i === 0 ? 'alex.chen' : '9999',
      url: 'http://127.0.0.1:43619',
    })),
  )
  await page.route('**/__test__/api', async (route) => {
    const raw = route.request().postData() ?? ''
    const field = raw.match(/name="JDATA"\r?\n\r?\n([^\r\n]+)/)?.[1]
    if (!field || route.request().method() !== 'POST') return route.abort()
    await route.fulfill({ json: respond(field) })
  })
  return state
}
