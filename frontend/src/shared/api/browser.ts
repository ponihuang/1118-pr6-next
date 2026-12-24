export function readCookie(name: string) {
  const entry = document.cookie.split(';').find((item) => item.trimStart().startsWith(name + '='))
  if (!entry) return ''
  try {
    return decodeURIComponent(entry.slice(entry.indexOf('=') + 1))
  } catch {
    return ''
  }
}

export function writeCookie(name: string, value: string | null) {
  const expire = value === null ? '; Max-Age=0' : ''
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie =
    name + '=' + encodeURIComponent(value ?? '') + '; Path=/; SameSite=Lax' + expire + secure
}

export function goToLogin() {
  const target = new URL(
    import.meta.env.VITE_LOGIN_URL || import.meta.env.BASE_URL + 'login',
    location.origin,
  )
  if (target.origin !== location.origin || target.pathname === location.pathname) {
    throw new Error('登录地址配置错误，请联系管理员')
  }
  location.replace(target.href)
}
