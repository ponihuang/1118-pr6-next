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
