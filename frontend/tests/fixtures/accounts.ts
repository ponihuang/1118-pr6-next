import type { Wire } from './types'
const sampleNames = [
  ['alex.chen', '陈柏宇'],
  ['mia.lin', '林雅婷'],
  ['kevin.wu', '吴冠廷'],
  ['audit_bot', '审核机器人'],
  ['yuki.hsu', '许心瑜'],
  ['jason.lee', '李承翰'],
  ['claire.kao', '高昕怡'],
  ['ryan.wang', '王奕翔'],
  ['jenny.liu', '刘佳颖'],
  ['pay_bot', '充值机器人'],
  ['nick.chou', '周家豪'],
  ['kelly.ho', '何雨欣'],
  ['daniel.lo', '罗柏辰'],
  ['vivian.yeh', '叶欣怡'],
  ['liam.hsu', '徐宥廷'],
]

export function initialAccounts(): Wire[] {
  return Array.from({ length: 32 }, (_, i) => {
    const [username, name] = sampleNames[i] ?? ['demo.' + i, '测试帐号 ' + i]
    const pad = (v: number) => String(v).padStart(2, '0')
    return {
      id: String(100 + i),
      username,
      name,
      level: i < 2 ? ['9999', '999'][i] : i % 3 === 2 ? '99' : '0',
      lastIp:
        i === 5 ? '' : ['192.0.2.', '198.51.100.', '203.0.113.'][i % 3] + String(12 + ((37 * i) % 216)),
      lastLoginAt:
        i === 5
          ? null
          : '2026-12-' +
            pad(24 - Math.floor(i / 5)) +
            ' ' +
            ['10:32', '10:18', '09:56', '09:41', '08:05'][i % 5],
      updatedAt: '2026-12-' + pad(23 - (i % 18)) + ' ' + ['16:25', '11:04', '08:30', '17:49'][i % 4],
      active: ![4, 11, 16].includes(i),
      otpBound: [1, 2, 3, 4].includes(i),
      otpEnabled: ![3, 5, 9].includes(i),
      robot: [3, 9].includes(i),
    }
  })
}
