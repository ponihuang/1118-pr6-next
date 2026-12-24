const cookies = new Map([
  ['username', 'alex.chen'],
  ['level', '9999'],
])
export function readCookie(key: string) {
  return cookies.get(key) ?? ''
}
export function writeCookie(key: string, value: string | null) {
  if (value === null) cookies.delete(key)
  else cookies.set(key, value)
}
export function goToLogin() {
  location.hash = '/login'
}
