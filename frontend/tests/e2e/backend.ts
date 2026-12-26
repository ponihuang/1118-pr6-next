import { expect, type Page } from '@playwright/test'
import { createFixture } from '../fixtures'

export async function attachBackend(page: Page) {
  const { state, respond } = createFixture()
  const cookie = {
    name: 'pr6_session',
    value: crypto.randomUUID(),
    domain: '127.0.0.1',
    path: '/api/v1',
    httpOnly: true,
  }
  await page.context().addCookies([cookie])
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request()
    if (req.method() !== 'GET') expect(req.headers()['x-requested-with']).toBe('XMLHttpRequest')
    if (req.postData()) expect(req.headers()['content-type']).toContain('application/json')
    if (
      !req.url().endsWith('/auth/ip') &&
      !(req.url().endsWith('/auth/session') && req.method() === 'POST')
    ) {
      const headers = await req.allHeaders()
      expect(headers.cookie?.includes('pr6_session=')).toBe(true)
    }
    const result = respond(req.method(), req.url(), req.postData() ? req.postDataJSON() : undefined)
    const headers: Record<string, string> = { 'Cache-Control': 'no-store' }
    if (req.url().endsWith('/auth/session') && result.status < 300) {
      if (req.method() === 'DELETE')
        headers['Set-Cookie'] = 'pr6_session=; Max-Age=0; Path=/api/v1; HttpOnly; SameSite=Lax'
      if (req.method() === 'POST')
        headers['Set-Cookie'] =
          'pr6_session=' + crypto.randomUUID() + '; Path=/api/v1; HttpOnly; SameSite=Lax'
    }
    await route.fulfill({
      status: result.status,
      headers,
      ...(result.body ? { json: result.body } : {}),
    })
  })
  return state
}
