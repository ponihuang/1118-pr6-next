const levels: Record<string, string> = {
  '0': '子帐号',
  '99': '一般管理员',
  '999': '最高管理员',
  '9999': '系统管理员',
}
export function roleLabel(level: string) {
  return Object.hasOwn(levels, level) ? levels[level] : '未知等级'
}
